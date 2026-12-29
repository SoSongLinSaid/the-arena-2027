/**
 * THE ARENA 2027 — Public read-only data API
 *
 * Bind this Apps Script project to the private Google Spreadsheet.
 * Deploy as a Web App that executes as the spreadsheet owner.
 * The endpoint intentionally supports GET only. Do not add public write actions.
 */

function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) throw new Error("No active spreadsheet. Bind this script to the competition spreadsheet.");

    const data = {
      competition: readSingleObject_(ss, "competition"),
      seasons: readRows_(ss, "seasons"),
      players: readRows_(ss, "players").filter(function (row) {
        return asBoolean_(row.active);
      }),
      matches: readRows_(ss, "matches").filter(function (row) {
        return String(row.status || "").toLowerCase() === "published";
      }),
      results: readRows_(ss, "results").filter(function (row) {
        return String(row.status || "").toLowerCase() === "published";
      }),
      awards: readRows_(ss, "awards").filter(function (row) {
        return String(row.status || "").toLowerCase() === "published";
      }),
      scoring: readSingleObject_(ss, "scoring"),
      publication: {
        status: "live",
        lastUpdated: new Date().toISOString()
      },
      datasetMode: "live"
    };

    var publishedMatchIds = {};
    data.matches.forEach(function (match) {
      publishedMatchIds[String(match.id)] = true;
    });
    data.results = data.results.filter(function (result) {
      return publishedMatchIds[String(result.matchId)] === true;
    });

    var payload = JSON.stringify(data);
    var callback = e && e.parameter ? String(e.parameter.prefix || "") : "";
    if (callback) {
      if (!/^[A-Za-z_$][0-9A-Za-z_$]*(\\.[A-Za-z_$][0-9A-Za-z_$]*)*$/.test(callback)) {
        return jsonOutput_({ error: "INVALID_CALLBACK" });
      }
      return ContentService.createTextOutput(callback + "(" + payload + ");")
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return jsonOutput_(data);
  } catch (error) {
    return jsonOutput_({
      error: "DATA_API_ERROR",
      message: String(error && error.message ? error.message : error)
    });
  }
}

function readRows_(ss, sheetName) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];

  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];

  var headers = values[0].map(function (value) {
    return String(value).trim();
  });

  return values.slice(1).filter(function (row) {
    return row.some(function (cell) {
      return cell !== "" && cell !== null;
    });
  }).map(function (row) {
    var item = {};
    headers.forEach(function (header, index) {
      if (header) item[header] = normalizeCell_(row[index], header);
    });
    return item;
  });
}

function readSingleObject_(ss, sheetName) {
  var rows = readRows_(ss, sheetName);
  return rows.length ? rows[0] : {};
}

function normalizeCell_(value, header) {
  if (value instanceof Date) return value.toISOString();

  if (header === "rules" && typeof value === "string") {
    return value.split("|").map(function (part) {
      return part.trim();
    }).filter(Boolean);
  }

  if ((header === "pointsByPlacement" || header === "tieBreakers") && typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch (error) {
      return header === "tieBreakers" ? [] : {};
    }
  }

  return value;
}

function asBoolean_(value) {
  if (value === true) return true;
  return ["true", "1", "yes", "y"].indexOf(String(value).trim().toLowerCase()) !== -1;
}

function jsonOutput_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
