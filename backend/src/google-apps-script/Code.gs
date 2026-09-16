// ============================================
// Google Apps Script — Web App (Code.gs)
// ============================================
// Deploy as: Execute as Me, Access: Anyone
// ============================================

const SHEET_ID = 'YOUR_GOOGLE_SHEET_ID_HERE';
const SECRET_TOKEN = 'YOUR_SECRET_TOKEN_HERE';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // Validate secret
    if (data.secret !== SECRET_TOKEN) {
      return sendJSON({ success: false, error: 'Invalid secret token' });
    }

    switch (data.action) {
      case 'findUserByEmail':
        return sendJSON(findUserByEmail(data.email));
      case 'createUser':
        return sendJSON(createUser(data.userData));
      case 'getUsers':
        return sendJSON(getUsers());
      case 'createProject':
        return sendJSON(createProject(data.projectData));
      case 'getUserProjects':
        return sendJSON(getUserProjects(data.userId));
      case 'getProjectById':
        return sendJSON(getProjectById(data.projectId));
      case 'updateProject':
        return sendJSON(updateProject(data.projectId, data.data));
      case 'saveAnalysis':
        return sendJSON(saveAnalysis(data.analysisData));
      case 'saveCertificate':
        return sendJSON(saveCertificate(data.certData));
      case 'saveReport':
        return sendJSON(saveReport(data.reportData));
      default:
        return sendJSON({ success: false, error: 'Unknown action: ' + data.action });
    }
  } catch (err) {
    return sendJSON({ success: false, error: err.toString() });
  }
}

function doGet(e) {
  return sendJSON({ status: 'ok', message: 'AI R&D Platform API is running' });
}

// ============================================
// AUTH HANDLERS
// ============================================

function findUserByEmail(email) {
  var sheet = getSheet('Users');
  var data = sheet.getDataRange().getValues();
  var headers = data[0];

  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var rowObj = {};
    for (var j = 0; j < headers.length; j++) {
      rowObj[headers[j]] = row[j];
    }
    if (rowObj.email === email) {
      return { success: true, user: rowObj };
    }
  }
  return { success: false, user: null };
}

function createUser(userData) {
  var sheet = getSheet('Users');
  var lastCol = sheet.getLastColumn();
  var headers;

  if (lastCol === 0) {
    // Sheet is completely empty — write headers first
    headers = ['id', 'name', 'email', 'passwordHash', 'role', 'department', 'createdAt'];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  } else {
    headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    if (headers.length === 0 || headers[0] === '') {
      headers = ['id', 'name', 'email', 'passwordHash', 'role', 'department', 'createdAt'];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    }
  }

  var row = headers.map(function(h) { return userData[h] !== undefined ? userData[h] : ''; });
  sheet.appendRow(row);

  return { success: true, message: 'User created' };
}

function getUsers() {
  return { success: true, users: getSheetData('Users') };
}

// ============================================
// PROJECT HANDLERS
// ============================================

function createProject(projectData) {
  var sheet = getSheet('Projects');
  var lastCol = sheet.getLastColumn();
  var headers;

  if (lastCol === 0) {
    // Sheet is completely empty — write headers first
    headers = ['id', 'projectId', 'userId', 'title', 'description', 'domain', 'client', 'engineer', 'department', 'priority', 'status', 'currentStep', 'imageUrl', 'date', 'createdAt', 'updatedAt'];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  } else {
    headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    if (headers.length === 0 || headers[0] === '') {
      headers = ['id', 'projectId', 'userId', 'title', 'description', 'domain', 'client', 'engineer', 'department', 'priority', 'status', 'currentStep', 'imageUrl', 'date', 'createdAt', 'updatedAt'];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    }
  }

  var row = headers.map(function(h) { return projectData[h] !== undefined ? projectData[h] : ''; });
  sheet.appendRow(row);

  return { success: true, message: 'Project created' };
}

function getUserProjects(userId) {
  var data = getSheetData('Projects');
  var projects = data.filter(function(p) { return p.userId === userId; });
  return { success: true, projects: projects };
}

function getProjectById(projectId) {
  var data = getSheetData('Projects');
  var project = data.find(function(p) { return p.id === projectId; });
  return { success: true, project: project || null };
}

function updateProject(projectId, updateData) {
  var sheet = getSheet('Projects');
  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var idCol = headers.indexOf('id');

  for (var i = 1; i < data.length; i++) {
    if (data[i][idCol] === projectId) {
      for (var key in updateData) {
        var col = headers.indexOf(key);
        if (col >= 0) {
          sheet.getRange(i + 1, col + 1).setValue(updateData[key]);
        }
      }
      return { success: true, message: 'Project updated' };
    }
  }
  return { success: false, error: 'Project not found' };
}

// ============================================
// ANALYSIS / CERTIFICATE / REPORT HANDLERS
// ============================================

function saveAnalysis(analysisData) {
  return appendToSheet('Analysis', analysisData);
}

function saveCertificate(certData) {
  return appendToSheet('Certificates', certData);
}

function saveReport(reportData) {
  return appendToSheet('Reports', reportData);
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function getSheet(name) {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  return sheet;
}

function getSheetData(sheetName) {
  var sheet = getSheet(sheetName);
  var data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];

  var headers = data[0];
  var results = [];
  for (var i = 1; i < data.length; i++) {
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      obj[headers[j]] = data[i][j];
    }
    results.push(obj);
  }
  return results;
}

function appendToSheet(sheetName, data) {
  var sheet = getSheet(sheetName);
  var lastCol = sheet.getLastColumn();
  var headers;

  if (lastCol === 0) {
    // Sheet is completely empty — write headers first
    headers = Object.keys(data);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  } else {
    headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    if (headers.length === 0 || headers[0] === '') {
      headers = Object.keys(data);
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    }
  }

  var row = headers.map(function(h) {
    var val = data[h];
    if (typeof val === 'object' && val !== null) return JSON.stringify(val);
    return val !== undefined ? val : '';
  });
  sheet.appendRow(row);

  return { success: true, message: 'Data saved to ' + sheetName };
}

function sendJSON(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
