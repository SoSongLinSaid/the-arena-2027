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

    // This deployment intentionally publishes only Season 01. All other
    // seasons and legacy annual metadata stay in the organiser's private Sheet.
    const publicSeasonId = "S01";
    const competition = publicFields_(readSingleObject_(ss, "competition"), [
      "name", "year", "tagline", "currency", "registrationUrl"
    ]);
    competition.quarterPrizePool = 500;
    competition.prizeAllocationStatus = "planned_subject_to_terms";
    competition.organiserType = "independent_individual";

    const seasons = readRows_(ss, "seasons").filter(function (row) {
      return publicText_(row.id) === publicSeasonId;
    }).map(function (row) {
      var season = publicFields_(row, ["id", "quarter", "label", "startMonth", "endMonth", "status"]);
      season.prizePool = 500;
      return season;
    });

    const players = readRows_(ss, "players").filter(function (row) {
      return asBoolean_(row.active) && publicOfficial_(row) &&
        publicText_(row.id) && publicText_(row.displayName) &&
        (!publicText_(row.seasonId) || publicText_(row.seasonId) === publicSeasonId);
    }).map(function (row) {
      var player = publicFields_(row, ["id", "displayName", "department", "avatarUrl", "recordType"]);
      player.active = true;
      return player;
    });
    const playerIds = new Set(players.map(function (row) { return publicText_(row.id); }));

    const matches = readRows_(ss, "matches").filter(function (row) {
      return publicText_(row.seasonId) === publicSeasonId && publicPublished_(row) &&
        publicOfficial_(row) && publicText_(row.id);
    }).map(function (row) {
      return publicFields_(row, ["id", "seasonId", "week", "title", "description",
        "rules", "tutorialUrl", "scheduledAt", "status", "recordType", "selectorPlayerId",
        "selectionOptions", "selectedGame", "selectionDeadline", "selectionStatus"]);
    });
    const publishedMatchIds = new Set(matches.map(function (row) { return publicText_(row.id); }));

    const results = readRows_(ss, "results").filter(function (row) {
      return publicPublished_(row) && publicOfficial_(row) &&
        publishedMatchIds.has(publicText_(row.matchId)) && playerIds.has(publicText_(row.playerId));
    }).map(function (row) {
      return publicFields_(row, ["matchId", "playerId", "placement", "points", "status",
        "recordType", "round1", "round2", "round3", "gameScore", "attemptCount",
        "selectorEligible", "attendanceStatus"]);
    });

    const awards = readRows_(ss, "awards").filter(function (row) {
      return publicText_(row.seasonId) === publicSeasonId && publicPublished_(row) &&
        playerIds.has(publicText_(row.playerId));
    }).map(function (row) {
      return publicFields_(row, ["id", "seasonId", "playerId", "title", "description", "status", "awardType"]);
    });

    // The confirmed S01 policy is fixed in the public site, rather than
    // inherited from the private Sheet's legacy or future-season scoring row.
    const scoring = {
      status: "confirmed", seasonId: publicSeasonId,
      pointsByPlacement: {"1":100,"2":90,"3":80,"4":70,"5":60,"6":50,"7":40,"8":30,"9":20,"10":10},
      participationPointsAfter10: 5, regularRounds: 5, countBestRegular: 4,
      finalMultiplier: 2, attendancePoints: 20,
      tieBreakers: ["First-place finishes", "Second-place finishes", "Third-place finishes", "Tie-break challenge"],
      seasonPrize: {champion:300, runnerUp:150, third:50},
      selector: {options:3, minOfficialAttempts:3, maxPrivilegesPerPlayer:1, hours:24, lastSourceRound:4},
      finalGameSelection: "organiser"
    };

    const data = {
      competition: competition, seasons: seasons, players: players, matches: matches,
      results: results, awards: awards, scoring: scoring,
      publication: {status: "live", lastUpdated: new Date().toISOString()},
      datasetMode: "live"
    };

    var payload = JSON.stringify(data);
    var callback = e && e.parameter ? String(e.parameter.prefix || "") : "";
    if (callback) {
      if (!/^[A-Za-z_$][0-9A-Za-z_$]*$/.test(callback)) {
        return jsonOutput_({ error: "INVALID_CALLBACK" });
      }
      return ContentService.createTextOutput(callback + "(" + payload + ");")
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return jsonOutput_(data);
  } catch (error) {
    return jsonOutput_({
      error: "DATA_API_ERROR",
      message: "Competition data is temporarily unavailable."
    });
  }
}

function publicFields_(row, fields) {
  var result = {};
  fields.forEach(function (key) {
    if (Object.prototype.hasOwnProperty.call(row, key)) result[key] = row[key];
  });
  return result;
}

function publicText_(value) {
  return String(value == null ? "" : value).trim();
}

function publicOfficial_(row) {
  return publicText_(row.recordType).toLowerCase() === "official";
}

function publicPublished_(row) {
  return publicText_(row.status).toLowerCase() === "published";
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
    var item = Object.create(null);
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
