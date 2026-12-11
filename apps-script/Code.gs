/**
 * CRBDS 2026 backend (Google Apps Script web app).
 *
 * Bound to a Google Sheet owned by the organizer account. See README.md.
 *
 * Script Properties (Project Settings > Script Properties):
 *   RESULTS_KEY    required for action=results. Long random string.
 *   FOLDER_ID      shared-drive folder that holds the slide decks.
 *   SESSION_TAG    optional. If set, survey posts must send ?session=<tag> (the QR code includes it).
 *   PDF_FOLDER_ID  optional. Link-shared folder for PDF copies of the decks (fallback).
 *   SURVEY_URL     optional. Defaults to the published survey.json on the site.
 *
 * Endpoints:
 *   POST  (text/plain JSON)              save one survey response
 *   GET   ?action=materials              list decks in FOLDER_ID (cached 60 s)
 *   GET   ?action=results&key=..&form=..&day=..   aggregated results only
 */

var DEFAULT_SURVEY_URL = 'https://abundantfrontier.github.io/bigdata2026/data/survey.json';

function prop_(key, fallback) {
  var v = PropertiesService.getScriptProperties().getProperty(key);
  return v === null || v === '' ? fallback : v;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function UserError(msg) { this.userError = msg; }

function hash_(s) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s))).slice(0, 32);
}

function getSurvey_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('survey');
  if (hit) return JSON.parse(hit);
  var res = UrlFetchApp.fetch(prop_('SURVEY_URL', DEFAULT_SURVEY_URL), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new UserError('survey definition unavailable');
  var text = res.getContentText();
  cache.put('survey', text, 600);
  return JSON.parse(text);
}

/* ------------------------------------------------------------------ */
/* Survey responses                                                    */
/* ------------------------------------------------------------------ */

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var survey = getSurvey_();
    var def = survey.forms[body.form];
    if (!def) throw new UserError('unknown form');

    var tag = prop_('SESSION_TAG', '');
    if (tag && String(body.session || '') !== tag) throw new UserError('survey closed');

    var day = Math.max(0, Math.min(10, parseInt(body.day, 10) || 0));
    var device = String(body.deviceId || '').slice(0, 80);
    if (!device) throw new UserError('missing device id');

    var cache = CacheService.getScriptCache();
    var dupKey = 'dup:' + hash_(device + '|' + body.form + '|' + (def.dayFromDate ? day : ''));
    if (cache.get(dupKey)) throw new UserError('duplicate');
    var rateKey = 'rate:' + hash_(device);
    var count = Number(cache.get(rateKey) || 0);
    if (count >= 5) throw new UserError('too many requests');
    cache.put(rateKey, String(count + 1), 60);

    var answers = validate_(def, body.answers || {});
    var codeWord = def.codeWord ? cleanText_(body.codeWord, 40) : '';
    appendResponse_(body.form, def, day, codeWord, answers);
    cache.put(dupKey, '1', 6 * 60 * 60);
    return json_({ ok: true });
  } catch (err) {
    if (!err.userError) console.error(err);
    return json_({ ok: false, error: err.userError || 'server error' });
  }
}

function cleanText_(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function validate_(def, raw) {
  var out = {};
  def.questions.forEach(function (q) {
    var v = raw[q.id];
    if (v === undefined || v === null || v === '') return;
    if (q.type === 'single') {
      if (q.options.indexOf(v) < 0) throw new UserError('invalid answer: ' + q.id);
      out[q.id] = v;
    } else if (q.type === 'multi') {
      if (!Array.isArray(v)) throw new UserError('invalid answer: ' + q.id);
      var picked = [];
      v.forEach(function (x) {
        if (q.options.indexOf(x) < 0) throw new UserError('invalid answer: ' + q.id);
        if (picked.indexOf(x) < 0) picked.push(x);
      });
      if (picked.length) out[q.id] = picked;
    } else if (q.type === 'scale') {
      var n = Number(v);
      if (!(n >= 1 && n <= 5 && Math.floor(n) === n)) throw new UserError('invalid answer: ' + q.id);
      out[q.id] = n;
    } else if (q.type === 'text') {
      var t = cleanText_(v, q.maxLength || 140);
      if (t) out[q.id] = t;
    }
  });
  return out;
}

function sheetName_(form) { return 'responses_' + form; }

function appendResponse_(form, def, day, codeWord, answers) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(sheetName_(form)) || ss.insertSheet(sheetName_(form));
    var base = ['timestamp', 'form', 'day', 'code_word'];
    var qIds = def.questions.map(function (q) { return q.id; });
    var header = sh.getLastRow() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0] : [];
    if (!header.length) {
      header = base.concat(qIds).concat(['raw_json']);
      sh.getRange(1, 1, 1, header.length).setValues([header]);
      sh.setFrozenRows(1);
    } else {
      // Add columns for questions added later (before raw_json).
      var missing = qIds.filter(function (id) { return header.indexOf(id) < 0; });
      if (missing.length) {
        var rawCol = header.indexOf('raw_json');
        missing.forEach(function (id) {
          sh.insertColumnBefore(rawCol + 1);
          sh.getRange(1, rawCol + 1).setValue(id);
          rawCol += 1;
        });
        header = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
      }
    }
    var row = header.map(function (h) {
      if (h === 'timestamp') return new Date();
      if (h === 'form') return form;
      if (h === 'day') return day;
      if (h === 'code_word') return codeWord;
      if (h === 'raw_json') return JSON.stringify(answers);
      var v = answers[h];
      if (v === undefined) return '';
      return Array.isArray(v) ? v.join('; ') : v;
    });
    sh.appendRow(row);
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------------ */
/* GET actions                                                         */
/* ------------------------------------------------------------------ */

function doGet(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.action === 'materials') return json_(materials_());
    if (p.action === 'results') return json_(results_(p));
    return json_({ ok: true, service: 'crbds2026' });
  } catch (err) {
    if (!err.userError) console.error(err);
    return json_({ ok: false, error: err.userError || 'server error' });
  }
}

var NAME_RE = /^\s*D(\d+)\s*[-_ ]\s*S(\d+)\s*[-–—:]\s*(.+?)\s*$/i;

function materials_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('materials');
  if (hit) return JSON.parse(hit);

  var folderId = prop_('FOLDER_ID', '');
  if (!folderId) throw new UserError('materials not configured');

  var pdfCopies = {};
  var pdfFolderId = prop_('PDF_FOLDER_ID', '');
  if (pdfFolderId) {
    var it = DriveApp.getFolderById(pdfFolderId).getFiles();
    while (it.hasNext()) { var pf = it.next(); if (!pf.isTrashed()) pdfCopies[pf.getName()] = pf.getUrl(); }
  }

  var files = [];
  walk_(DriveApp.getFolderById(folderId), '', files, pdfCopies);
  files.sort(function (a, b) {
    return (a.sessionId || 'zz').localeCompare(b.sessionId || 'zz', 'en', { numeric: true }) || a.name.localeCompare(b.name);
  });
  var result = { ok: true, updated: new Date().toISOString(), files: files };
  var text = JSON.stringify(result);
  if (text.length < 90000) cache.put('materials', text, 60);
  return result;
}

/** Never list private data files (spreadsheets, survey responses, participant lists), even if they are put in the shared folder. */
function isPrivate_(name, mime) {
  return /survey|participant|respuesta|encuesta|roster|attendee|registration|inscrip/i.test(name) ||
    /spreadsheet|sheet|excel|csv/i.test(mime) || /\.(xlsx?|csv|tsv|ods)$/i.test(name);
}

function walk_(folder, path, out, pdfCopies) {
  var it = folder.getFiles();
  while (it.hasNext()) {
    var f = it.next();
    if (f.isTrashed()) continue;
    var name = f.getName();
    var mime = f.getMimeType();
    if (isPrivate_(name, mime)) continue;
    var id = f.getId();
    var base = name.replace(/\.(pdf|pptx?|docx?|key)$/i, '');
    var m = base.match(NAME_RE);
    var pdfUrl = pdfCopies[base + '.pdf'] || null;
    if (!pdfUrl) {
      if (mime === MimeType.GOOGLE_SLIDES) pdfUrl = 'https://docs.google.com/presentation/d/' + id + '/export/pdf';
      else if (mime === MimeType.GOOGLE_DOCS) pdfUrl = 'https://docs.google.com/document/d/' + id + '/export?format=pdf';
    }
    out.push({
      id: id,
      name: name,
      title: m ? m[3] : base,
      sessionId: m ? 'D' + Number(m[1]) + '-S' + Number(m[2]) : null,
      folder: path,
      mimeType: mime,
      modifiedTime: f.getLastUpdated().toISOString(),
      viewUrl: f.getUrl(),
      pdfUrl: pdfUrl
    });
  }
  var sub = folder.getFolders();
  while (sub.hasNext()) {
    var s = sub.next();
    if (!s.isTrashed()) walk_(s, path ? path + '/' + s.getName() : s.getName(), out, pdfCopies);
  }
}

function results_(p) {
  var key = prop_('RESULTS_KEY', '');
  if (!key || p.key !== key) throw new UserError('presenter key required');
  var survey = getSurvey_();
  var def = survey.forms[p.form];
  if (!def) throw new UserError('unknown form');
  var dayFilter = p.day ? Number(p.day) : null;

  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName_(p.form));
  var values = sh && sh.getLastRow() > 1 ? sh.getDataRange().getValues() : [];
  var header = values.length ? values[0] : [];
  var rows = values.slice(1).filter(function (r) {
    return dayFilter === null || Number(r[header.indexOf('day')]) === dayFilter;
  });

  var questions = def.questions.map(function (q) {
    var col = header.indexOf(q.id);
    var vals = col < 0 ? [] : rows.map(function (r) { return r[col]; }).filter(function (v) { return v !== '' && v !== null; });
    var agg = { id: q.id, type: q.type, text: q.text, n: vals.length };
    if (q.type === 'single' || q.type === 'multi') {
      agg.counts = {};
      q.options.forEach(function (o) { agg.counts[o] = 0; });
      vals.forEach(function (v) {
        (q.type === 'multi' ? String(v).split('; ') : [String(v)]).forEach(function (o) {
          if (agg.counts.hasOwnProperty(o)) agg.counts[o] += 1;
        });
      });
    } else if (q.type === 'scale') {
      agg.dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      var sum = 0;
      vals.forEach(function (v) { var n = Number(v); if (agg.dist.hasOwnProperty(n)) { agg.dist[n] += 1; sum += n; } });
      agg.mean = vals.length ? Math.round((sum / vals.length) * 100) / 100 : null;
    } else if (q.type === 'text') {
      agg.recent = vals.slice(-30).reverse().map(String);
      var words = {};
      vals.forEach(function (v) {
        String(v).toLowerCase().split(/[^\p{L}\p{N}'-]+/u).forEach(function (w) {
          if (w.length > 1) words[w] = (words[w] || 0) + 1;
        });
      });
      agg.words = Object.keys(words).map(function (w) { return { word: w, count: words[w] }; })
        .sort(function (a, b) { return b.count - a.count; }).slice(0, 60);
    }
    return agg;
  });
  // Never returns raw rows or code words.
  return { ok: true, form: p.form, day: dayFilter, responses: rows.length, questions: questions, updated: new Date().toISOString() };
}

/* ------------------------------------------------------------------ */
/* Tools to run by hand from the editor                                */
/* ------------------------------------------------------------------ */

/** Run once from the editor: authorizes the script and checks the settings. */
function testSetup() {
  console.log('Sheet: ' + SpreadsheetApp.getActiveSpreadsheet().getName());
  console.log('Survey forms: ' + Object.keys(getSurvey_().forms).join(', '));
  console.log('RESULTS_KEY set: ' + !!prop_('RESULTS_KEY', ''));
  console.log('SESSION_TAG: ' + (prop_('SESSION_TAG', '') || '(none, any session accepted)'));
  CacheService.getScriptCache().remove('materials');
  var m = materials_();
  console.log('Decks found: ' + m.files.length);
  m.files.slice(0, 20).forEach(function (f) { console.log('  ' + (f.sessionId || 'other') + '  ' + f.name); });
}

/**
 * Creates a Google Form for the start-of-week ("pre") survey from survey.json,
 * sends its responses to a new tab in this Sheet, and logs the links.
 * Each run makes a NEW form. Put the "Respond" link in survey.json (googleFormUrl).
 */
function createPreSurveyForm() {
  return createGoogleForm_('pre');
}

function createGoogleForm_(formKey) {
  CacheService.getScriptCache().remove('survey');
  var survey = getSurvey_();
  var def = survey.forms[formKey];
  if (!def) throw new Error('No form "' + formKey + '" in survey.json');

  var form = FormApp.create('CRBDS 2026 · ' + def.title);
  form.setDescription(def.intro + '\n\n' + survey.notice);
  form.setCollectEmail(false);
  form.setAllowResponseEdits(false);
  form.setShowLinkToRespondAgain(false);
  form.setConfirmationMessage('Thank you! Your answers were saved.');
  try { form.setRequireLogin(false); } catch (e) { console.warn('Could not turn off "Restrict to users in your organization": ' + e); }

  if (def.codeWord) {
    form.addTextItem()
      .setTitle('Code word (optional)')
      .setHelpText('Choose a word you will remember on Friday. It links your answers on Monday and Friday. Do not use your name.')
      .setValidation(FormApp.createTextValidation().requireTextLengthLessThanOrEqualTo(40).build());
  }
  def.questions.forEach(function (q) {
    if (q.type === 'single') {
      form.addMultipleChoiceItem().setTitle(q.text).setChoiceValues(q.options).showOtherOption(!!q.allowOther);
    } else if (q.type === 'multi') {
      form.addCheckboxItem().setTitle(q.text).setChoiceValues(q.options).showOtherOption(!!q.allowOther);
    } else if (q.type === 'scale') {
      form.addScaleItem().setTitle(q.text).setBounds(1, 5).setLabels(survey.scaleLabels['1'], survey.scaleLabels['5']);
    } else if (q.type === 'text' && q.long) {
      form.addParagraphTextItem().setTitle(q.text)
        .setValidation(FormApp.createParagraphTextValidation().requireTextLengthLessThanOrEqualTo(q.maxLength || 500).build());
    } else if (q.type === 'text') {
      form.addTextItem().setTitle(q.text)
        .setValidation(FormApp.createTextValidation().requireTextLengthLessThanOrEqualTo(q.maxLength || 140).build());
    }
  });

  form.setDestination(FormApp.DestinationType.SPREADSHEET, SpreadsheetApp.getActiveSpreadsheet().getId());
  console.log('Respond link (put in survey.json googleFormUrl): ' + form.getPublishedUrl());
  console.log('Edit link: ' + form.getEditUrl());
  return form.getPublishedUrl();
}

/**
 * Creates the Google Form that hackathon teams use to hand in their
 * deliverables: team name, theme song and logo, project question, Hugging Face model, GitHub repo, and up to
 * five team members. Title and intro come from survey.json
 * (forms.deliverables). Responses go to a new tab in this Sheet; they include
 * names and emails, so keep the Sheet private. Each run makes a NEW form. Put
 * the "Respond" link in survey.json (forms.deliverables.googleFormUrl).
 */
var PITCH_PROJECTS_ = [
  'Breast Cancer Subtype Explainer',
  'NutriScan EN/ES: Bilingual Food & Allergen Assistant',
  'Ecosystem Sandbox',
  'Liar Liar',
  'Text-to-CAD: Teaching Qwen3 to Write CadQuery',
  'PastureAlert: Satellite Advice on Telegram',
];

function createDeliverablesForm() {
  CacheService.getScriptCache().remove('survey');
  var def = getSurvey_().forms.deliverables || {};
  var form = FormApp.create('CRBDS 2026 · ' + (def.title || 'Hackathon deliverables'));
  form.setDescription(def.formIntro || def.intro || '');
  form.setCollectEmail(false);
  form.setAllowResponseEdits(true);
  form.setShowLinkToRespondAgain(false);
  form.setConfirmationMessage('Thank you! Your team\'s deliverables were saved. Use "Edit your response" if a link changes.');
  try { form.setRequireLogin(false); } catch (e) { console.warn('Could not turn off "Restrict to users in your organization": ' + e); }

  var url = function (pattern, msg) {
    return FormApp.createTextValidation().setHelpText(msg).requireTextMatchesPattern(pattern).build();
  };

  form.addSectionHeaderItem().setTitle('Team');
  // Titles must match src/data/projects.json: scripts/project_sync.py matches rows by them.
  form.addListItem().setTitle('Pitch project')
    .setHelpText('The pitch project your team built. Give your own team name in the next question.')
    .setChoiceValues(PITCH_PROJECTS_)
    .setRequired(true);
  form.addTextItem().setTitle('Team name').setRequired(true);
  form.addTextItem().setTitle('Team theme song name')
    .setHelpText('The song title and artist.')
    .setRequired(true);
  form.addTextItem().setTitle('Team theme song URL')
    .setHelpText('A link to the song, for example on YouTube or Spotify.')
    .setValidation(url('https?://\\S+', 'Enter the full link, starting with https://'))
    .setRequired(true);
  // Apps Script cannot create file-upload questions. After running this, open
  // the edit link and add a "File upload" question titled "Team logo" (images
  // only, 1 file, 10 MB) right after "Team theme song URL".

  form.addSectionHeaderItem().setTitle('Project');
  form.addParagraphTextItem().setTitle('Project question')
    .setHelpText('The question your fine-tuned model answers, as on your pitch slide.')
    .setRequired(true);
  form.addTextItem().setTitle('Project Hugging Face model URL')
    .setHelpText('For example https://huggingface.co/your-username/your-model')
    .setValidation(url('https://huggingface\\.co/\\S+', 'Enter the full model link, starting with https://huggingface.co/'))
    .setRequired(true);
  form.addTextItem().setTitle('Project GitHub repository URL')
    .setHelpText('For example https://github.com/your-username/your-repo')
    .setValidation(url('https://github\\.com/\\S+', 'Enter the full repository link, starting with https://github.com/'))
    .setRequired(true);

  for (var n = 1; n <= 5; n++) {
    var first = n === 1;
    form.addSectionHeaderItem().setTitle('Team member ' + n)
      .setHelpText(first ? 'Required. Fill in one section per team member.' : 'Optional. Leave blank if your team has fewer than ' + n + ' members.');
    form.addTextItem().setTitle('Member ' + n + ': name').setRequired(first);
    form.addTextItem().setTitle('Member ' + n + ': email')
      .setValidation(FormApp.createTextValidation().setHelpText('Enter a valid email address.').requireTextIsEmail().build())
      .setRequired(first);
    form.addTextItem().setTitle('Member ' + n + ': GitHub username').setHelpText('Only the username, not the full link.');
    form.addTextItem().setTitle('Member ' + n + ': Hugging Face username').setHelpText('Only the username, not the full link.');
    form.addTextItem().setTitle('Member ' + n + ': LinkedIn profile URL')
      .setHelpText('Optional. For example https://www.linkedin.com/in/your-name')
      .setValidation(url('https://([a-z]+\\.)?linkedin\\.com/\\S+', 'Enter the full profile link, starting with https://www.linkedin.com/'));
  }

  form.setDestination(FormApp.DestinationType.SPREADSHEET, SpreadsheetApp.getActiveSpreadsheet().getId());
  console.log('Respond link (put in survey.json forms.deliverables.googleFormUrl): ' + form.getPublishedUrl());
  console.log('Edit link: ' + form.getEditUrl());
  return form.getPublishedUrl();
}

/**
 * Fallback if students cannot open shared-drive files: saves a PDF copy of every
 * Google Slides / Docs deck in FOLDER_ID into PDF_FOLDER_ID (share that folder
 * "Anyone with the link can view"). Run by hand or with a time-driven trigger.
 */
function exportDecksToPdf() {
  var src = DriveApp.getFolderById(prop_('FOLDER_ID', ''));
  var dest = DriveApp.getFolderById(prop_('PDF_FOLDER_ID', ''));
  var existing = {};
  var it = dest.getFiles();
  while (it.hasNext()) { var d = it.next(); if (!d.isTrashed()) existing[d.getName()] = d; }

  var list = [];
  walk_(src, '', list, {});
  var made = 0;
  list.forEach(function (f) {
    if (f.mimeType !== MimeType.GOOGLE_SLIDES && f.mimeType !== MimeType.GOOGLE_DOCS) return;
    var pdfName = f.name + '.pdf';
    var old = existing[pdfName];
    if (old && old.getLastUpdated() >= new Date(f.modifiedTime)) return;
    var blob = DriveApp.getFileById(f.id).getAs(MimeType.PDF).setName(pdfName);
    if (old) old.setTrashed(true);
    dest.createFile(blob);
    made += 1;
  });
  CacheService.getScriptCache().remove('materials');
  console.log('PDF copies made or updated: ' + made);
}
