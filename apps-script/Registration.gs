/**
 * THE ARENA — Invitation registration and Avatar Forge
 * Add this file to the EXISTING private, spreadsheet-bound Apps Script project.
 * Keep Code.gs (the public GET API) unchanged.
 * No web-app write endpoints and no secrets in this repository.
 */
const ARENA_REG = Object.freeze({
  title: "THE ARENA 2027 — Challenger Registration",
  home: "https://sosonglinsaid.github.io/the-arena-2027/",
  queue: "_registration_queue",
  playerHeaders: ["id","displayName","department","avatarUrl","active","recordType"],
  queueHeaders: ["responseId","state","playerId","sourceFileId","style","attempts","updatedAt","generatedFileId","avatarUrl","lastError"],
  name: "Challenger Name",
  dept: "Department Code",
  style: "Avatar Style",
  photo: "Profile Photo",
  consent: "Photo and public roster consent",
  consentAnswer: "I agree — I am uploading my own photo and consent to the uses described above.",
  styles: ["Dark Knight","Tactical Champion","Shadow Assassin","Arena Champion"],
  maxBytes: 10*1024*1024,
  processingMinutes: 20
});

/** STEP 1: run once from the Apps Script editor attached to Competition Data. */
function arenaPrepareRegistration() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("Open Extensions > Apps Script from your competition spreadsheet.");
  arenaPlayers_(ss); // Fail before creating a form if the existing schema differs.
  arenaCompetition_(ss);
  arenaQueue_(ss, true);
  props.setProperty("ARENA_SPREADSHEET_ID", ss.getId());
  if (!props.getProperty("ARENA_FORGE_FOLDER_ID")) {
    const folder = DriveApp.createFolder("THE ARENA — Private Forge Output");
    props.setProperty("ARENA_FORGE_FOLDER_ID", folder.getId());
  }
  let form;
  if (props.getProperty("ARENA_FORM_ID")) {
    form = FormApp.openById(props.getProperty("ARENA_FORM_ID"));
  } else {
    form = FormApp.create(ARENA_REG.title, false);
    props.setProperty("ARENA_FORM_ID", form.getId());
  }
  if (!form.getItems().length) {
    form.setDescription(
      "Season 01 · Jan–Mar 2027 · planned RM500 season prizes\n6 games. One every 2 weeks.\n\nThis is a free, voluntary event organised by an individual, not affiliated with or sponsored by any company. Season prizes are conditional on final verification and published terms. Read the competition rules before registering: https://sosonglinsaid.github.io/the-arena-2027/index.html#season-rules\n\nEnter your display name and department code. Upload one clear photo of yourself (JPEG, PNG or WebP; max 10 MB). Google sign-in required.\n\nWhen AI processing is enabled, your photo is sent to OpenAI for avatar redesign. Only the generated avatar is hosted publicly via Cloudinary. Your display name, department code and generated avatar may appear on the public Arena website. The original photo stays private. No photos of others or confidential workplace images. Contact the organiser to withdraw."
    );
    form.setCollectEmail(false).setAllowResponseEdits(false).setPublishingSummary(false)
      .setLimitOneResponsePerUser(true)
      .setConfirmationMessage("CHALLENGE ACCEPTED. Registration received. Your battle avatar will be forged when AI processing is ready. Return to THE ARENA: "+ARENA_REG.home);
    form.addTextItem().setTitle(ARENA_REG.name).setHelpText("Your public display name.").setRequired(true);
    form.addTextItem().setTitle(ARENA_REG.dept).setHelpText("Department code, not employee ID.").setRequired(true);
    form.addMultipleChoiceItem().setTitle(ARENA_REG.style).setChoiceValues(ARENA_REG.styles).setRequired(true);
    form.addCheckboxItem().setTitle(ARENA_REG.consent)
      .setChoiceValues([ARENA_REG.consentAnswer]).setRequired(true);
  }
  // Apps Script cannot add file-upload questions. Add Profile Photo manually in Forms.
  console.log("Add the required file-upload item and publish for invited responders: "+form.getEditUrl());
  if (!props.getProperty("ARENA_AI_ENABLED")) props.setProperty("ARENA_AI_ENABLED", "false");
  if (!props.getProperty("ARENA_AI_DAILY_LIMIT")) props.setProperty("ARENA_AI_DAILY_LIMIT", "10");
}

/** STEP 2: after manually adding Profile Photo and publishing the form, run this. */
function arenaActivateRegistration() {
  const ss=arenaSpreadsheet_(), form=arenaForm_();
  arenaPlayers_(ss);
  arenaQueue_(ss, true);
  const expected = [
    [ARENA_REG.name, FormApp.ItemType.TEXT], [ARENA_REG.dept, FormApp.ItemType.TEXT],
    [ARENA_REG.style, FormApp.ItemType.MULTIPLE_CHOICE], [ARENA_REG.consent, FormApp.ItemType.CHECKBOX],
    [ARENA_REG.photo, FormApp.ItemType.FILE_UPLOAD]
  ];
  expected.forEach(pair => {
    const items=form.getItems().filter(i=>i.getTitle()===pair[0] && i.getType()===pair[1]);
    if(items.length!==1) throw new Error("Form item missing or duplicated: "+pair[0]);
  });
  if (form.supportsAdvancedResponderPermissions() && !form.isPublished())
    throw new Error("Publish the form in Google Forms first, with the intended responder access.");
  if (!form.isAcceptingResponses()) throw new Error("Enable accepting responses in Google Forms first.");
  const triggers=ScriptApp.getProjectTriggers();
  if (!triggers.some(t=>t.getHandlerFunction()==="arenaOnFormSubmit" && t.getTriggerSourceId()===form.getId()))
    ScriptApp.newTrigger("arenaOnFormSubmit").forForm(form).onFormSubmit().create();
  if (!triggers.some(t=>t.getHandlerFunction()==="arenaForgeTick"))
    ScriptApp.newTrigger("arenaForgeTick").timeBased().everyMinutes(5).create();
  const link=form.getPublishedUrl();
  if (!/^https:\/\/docs\.google\.com\/forms\/d\/(?:e\/)?[\w-]+\/viewform(?:[/?#]|$)/.test(link))
    throw new Error("Unexpected responder URL.");
  arenaSetRegistrationUrl_(ss,link);
  console.log("Invitation: "+ARENA_REG.home+"invite/");
  console.log("Responder link: "+link);
  console.log("Submit one test through the real Form UI; do not use script-generated test responses.");
}

/** Installed Form submit trigger; no user can call a public write endpoint. */
function arenaOnFormSubmit(e) {
  if (!e || !e.response || !e.source || e.source.getId()!==arenaForm_().getId()) throw new Error("Expected authorised Forms submit event.");
  arenaRegisterResponse_(e.response);
}

/** Admin-only manual recovery if a submit trigger was missed. No AI charge here. */
function arenaRecoverResponses() {
  const form=arenaForm_();
  form.getResponses().forEach(response=>arenaRegisterResponse_(response));
}

/** Stop accepting signups and remove the public link, without deleting data. */
function arenaCloseRegistration() {
  const form=arenaForm_();
  form.setAcceptingResponses(false);
  arenaSetRegistrationUrl_(arenaSpreadsheet_(),"");
}

function arenaSpreadsheet_() {
  const id=PropertiesService.getScriptProperties().getProperty("ARENA_SPREADSHEET_ID");
  if (!id) throw new Error("Run arenaPrepareRegistration first.");
  return SpreadsheetApp.openById(id);
}
function arenaForm_() {
  const id=PropertiesService.getScriptProperties().getProperty("ARENA_FORM_ID");
  if (!id) throw new Error("Run arenaPrepareRegistration first.");
  return FormApp.openById(id);
}
function arenaValidateHeaders_(sheet, expected) {
  if (!sheet || sheet.getLastColumn()<expected.length) throw new Error("Missing sheet or columns: "+expected.join(", "));
  const got=sheet.getRange(1,1,1,sheet.getLastColumn()).getDisplayValues()[0];
  if (got.length!==expected.length || !expected.every((h,i)=>got[i]===h))
    throw new Error("Unexpected schema in "+sheet.getName()+"; preserve the expected column order.");
  return sheet;
}
function arenaPlayers_(ss) {
  return arenaValidateHeaders_(ss.getSheetByName("players"),ARENA_REG.playerHeaders);
}
function arenaQueue_(ss,create) {
  let sheet=ss.getSheetByName(ARENA_REG.queue);
  if (!sheet && create) {
    sheet=ss.insertSheet(ARENA_REG.queue);
    sheet.getRange(1,1,1,ARENA_REG.queueHeaders.length).setValues([ARENA_REG.queueHeaders]).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return arenaValidateHeaders_(sheet,ARENA_REG.queueHeaders);
}
function arenaCompetition_(ss) {
  const sheet=ss.getSheetByName("competition");
  if (!sheet || sheet.getLastRow()<2) throw new Error("Missing competition record.");
  const headers=sheet.getRange(1,1,1,sheet.getLastColumn()).getDisplayValues()[0];
  if (!["name","year","annualPrizePool"].every(h=>headers.includes(h))) throw new Error("Unexpected competition record.");
  if (headers.filter(h=>h==="registrationUrl").length>1) throw new Error("Duplicate registrationUrl columns.");
  return {sheet,headers};
}
function arenaSetRegistrationUrl_(ss,url) {
  const target=arenaCompetition_(ss);
  let col=target.headers.indexOf("registrationUrl")+1;
  if (!col) {col=target.headers.length+1;target.sheet.getRange(1,col).setValue("registrationUrl");}
  target.sheet.getRange(2,col).setValue(url);
}
function arenaRows_(sheet) {
  const n=sheet.getLastRow()-1;
  return n>0 ? sheet.getRange(2,1,n,sheet.getLastColumn()).getValues() : [];
}
function arenaFindRow_(sheet, id) {
  return arenaRows_(sheet).findIndex(r=>String(r[0])===String(id))+2; // 1 means not found
}
function arenaInput_(value, max) {
  const text=String(value==null?"":value).trim().replace(/\s+/g," ");
  if (!text || text.length>max || /^[=+\-@']/.test(text) || /[\u0000-\u001f\u007f]/.test(text))
    throw new Error("Invalid name or department.");
  return text;
}
function arenaIdentity_(name,dept) {
  return [String(name).trim().replace(/\s+/g," ").toLowerCase(),String(dept).trim().replace(/\s+/g," ").toLowerCase()].join("\u0000");
}
function arenaParseResponse_(response) {
  const answers={};
  response.getItemResponses().forEach(a=>{answers[a.getItem().getTitle()]=a.getResponse();});
  const consent=answers[ARENA_REG.consent];
  if (!Array.isArray(consent)||consent.length!==1||consent[0]!==ARENA_REG.consentAnswer) throw new Error("Consent missing.");
  const photos=answers[ARENA_REG.photo];
  if (!Array.isArray(photos)||photos.length!==1||!/^[-\w]{10,}$/.test(String(photos[0]))) throw new Error("Exactly one image upload is required.");
  const style=String(answers[ARENA_REG.style]||"");
  if (!ARENA_REG.styles.includes(style)) throw new Error("Invalid avatar style.");
  return {name:arenaInput_(answers[ARENA_REG.name],80),dept:arenaInput_(answers[ARENA_REG.dept],40),fileId:String(photos[0]),style};
}
function arenaRegisterResponse_(response) {
  const id=String(response.getId()||"");
  if (!id) throw new Error("Missing response ID.");
  const lock=LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const ss=arenaSpreadsheet_(), queue=arenaQueue_(ss,false), players=arenaPlayers_(ss);
    let qrow=arenaFindRow_(queue,id), job=qrow>1?queue.getRange(qrow,1,1,10).getValues()[0]:null;
    if (job && job[1]!=="REGISTERING") return;
    let details;
    try {
      details=arenaParseResponse_(response);
      const file=DriveApp.getFileById(details.fileId);
      if (!["image/jpeg","image/png","image/webp"].includes(file.getMimeType()) || file.getSize()>ARENA_REG.maxBytes) throw new Error("Unsupported image.");
    } catch(error) {
      if (!job) queue.appendRow([id,"REJECTED","","","",0,new Date(),"","","Invalid or inaccessible upload, details or consent."]);
      else queue.getRange(qrow,2,1,9).setValues([["REJECTED",job[2],job[3],job[4],0,new Date(),"","","Registration validation failed."]]);
      return;
    }
    let playerId=job?String(job[2]):"C-"+Utilities.getUuid().replace(/-/g,"").slice(0,12).toUpperCase();
    const existing=arenaRows_(players);
    if (!job) {
      if (existing.some(r=>arenaIdentity_(r[1],r[2])===arenaIdentity_(details.name,details.dept))) {
        queue.appendRow([id,"DUPLICATE","","","",0,new Date(),"","","Same name and department already registered; organiser review if needed."]);
        return;
      }
      queue.appendRow([id,"REGISTERING",playerId,details.fileId,details.style,0,new Date(),"","",""]);
      SpreadsheetApp.flush();
      qrow=arenaFindRow_(queue,id);
    }
    if (!existing.some(r=>String(r[0])===playerId)) {
      const row=players.getLastRow()+1;
      players.getRange(row,1,1,4).setNumberFormat("@");
      players.getRange(row,1,1,6).setValues([[playerId,details.name,details.dept,"",true,"official"]]);
      SpreadsheetApp.flush();
    }
    queue.getRange(qrow,2).setValue("PENDING");
    queue.getRange(qrow,7).setValue(new Date());
  } finally { lock.releaseLock(); }
}

/** Scheduled private worker: one job per run; no work unless explicitly enabled. */
function arenaForgeTick() {
  const props=PropertiesService.getScriptProperties(), cfg=arenaForgeConfig_(props);
  if (!cfg) return;
  const lock=LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  let job, queue, ss;
  try {
    ss=arenaSpreadsheet_(); queue=arenaQueue_(ss,false);
    const rows=arenaRows_(queue), now=Date.now();
    rows.forEach((r,i)=>{
      if (r[1]==="PROCESSING" && now-new Date(r[6]).getTime()>ARENA_REG.processingMinutes*60000) {
        queue.getRange(i+2,2).setValue("FAILED");
        queue.getRange(i+2,10).setValue("Worker timed out; inspect before retrying.");
      }
    });
    const day=Utilities.formatDate(new Date(),"Asia/Kuala_Lumpur","yyyy-MM-dd");
    const budgetKey="ARENA_AI_ATTEMPTS_"+day;
    const used=Number(props.getProperty(budgetKey)||"0");
    const index=rows.findIndex(r=>r[1]==="PENDING" && (r[7] || used<cfg.dailyLimit));
    if (index<0) return;
    job=rows[index].slice();
    const row=index+2;
    const player=arenaRows_(arenaPlayers_(ss)).find(r=>String(r[0])===String(job[2]));
    if (!player || player[4]!==true || String(player[5]).toLowerCase()!=="official") {
      queue.getRange(row,2).setValue("CANCELLED");return;
    }
    if (!job[7]) props.setProperty(budgetKey,String(used+1)); // reserve a paid attempt before calling the service
    job[5]=Number(job[5]||0)+1;
    queue.getRange(row,2).setValue("PROCESSING");
    queue.getRange(row,6,1,2).setValues([[job[5],new Date()]]);
    queue.getRange(row,10).clearContent();
    SpreadsheetApp.flush();
  } finally {lock.releaseLock();}
  if (!job) return;
  let step="AI image generation";
  try {
    let output;
    if (job[7]) output=DriveApp.getFileById(String(job[7])).getBlob().setName("arena.png");
    else {
      const source=DriveApp.getFileById(String(job[3]));
      if (!["image/jpeg","image/png","image/webp"].includes(source.getMimeType()) || source.getSize()>ARENA_REG.maxBytes) throw new Error("Bad input");
      output=arenaGenerateAvatar_(source.getBlob(),String(job[4]),cfg,String(job[2]));
      step="Private image storage";
      const saved=DriveApp.getFolderById(cfg.folderId).createFile(output.copyBlob().setName(String(job[2])+".png"));
      arenaUpdateJob_(queue,job[0],8,saved.getId());
    }
    step="Public avatar upload";
    const url=arenaUploadAvatar_(output,String(job[2]),cfg);
    step="Roster update";
    const finishLock=LockService.getScriptLock();finishLock.waitLock(30000);
    try {
      const players=arenaPlayers_(ss), row=arenaFindRow_(players,job[2]), qrow=arenaFindRow_(queue,job[0]);
      if (qrow<2) throw new Error("Missing job");
      const current=row>1?players.getRange(row,1,1,6).getValues()[0]:null;
      if (!current || current[4]!==true || String(current[5]).toLowerCase()!=="official") {
        queue.getRange(qrow,9).setValue(url); // retained for organiser deletion/withdrawal
        queue.getRange(qrow,2).setValue("CANCELLED");return;
      }
      players.getRange(row,4).setValue(url); // never write original upload URL into the public roster
      queue.getRange(qrow,9).setValue(url);
      queue.getRange(qrow,2).setValue("COMPLETE");
      queue.getRange(qrow,7).setValue(new Date());
    } finally {finishLock.releaseLock();}
  } catch(error) {
    // Do not log provider response bodies, keys, personal images or raw file links.
    arenaUpdateJob_(queue,job[0],10,step+" failed. Inspect configuration and retry manually.");
    arenaUpdateJob_(queue,job[0],2,"FAILED");
    arenaUpdateJob_(queue,job[0],7,new Date());
  }
}
function arenaUpdateJob_(queue,id,col,value) {
  const lock=LockService.getScriptLock();lock.waitLock(30000);
  try {const row=arenaFindRow_(queue,id);if(row<2)throw new Error("Missing queue row");queue.getRange(row,col).setValue(value);}
  finally {lock.releaseLock();}
}
function arenaForgeConfig_(props) {
  if (props.getProperty("ARENA_AI_ENABLED")!=="true") return null;
  const config={
    key:props.getProperty("OPENAI_API_KEY"),model:props.getProperty("ARENA_IMAGE_MODEL")||"gpt-image-2.5-flare",
    cloud:props.getProperty("CLOUDINARY_CLOUD_NAME"),cloudKey:props.getProperty("CLOUDINARY_API_KEY"),
    cloudSecret:props.getProperty("CLOUDINARY_API_SECRET"),folderId:props.getProperty("ARENA_FORGE_FOLDER_ID"),
    dailyLimit:Number(props.getProperty("ARENA_AI_DAILY_LIMIT")||"10")
  };
  if (!config.key||!config.cloudKey||!config.cloudSecret||!config.folderId||!/^[-\w]+$/.test(config.cloud||"")||
      !Number.isInteger(config.dailyLimit)||config.dailyLimit<1||config.dailyLimit>50)
    throw new Error("Avatar Forge configuration incomplete. Keep ARENA_AI_ENABLED false until all properties are set.");
  return config;
}
function arenaAvatarPrompt_(style) {
  const costumes={
    "Dark Knight":"dark medieval-inspired black steel armour and burgundy cloth, no helmet",
    "Tactical Champion":"matte black esports-inspired tactical outfit, restrained crimson details, no weapons",
    "Shadow Assassin":"dark fantasy hooded outfit with the face fully visible, subtle red fabric, no weapons",
    "Arena Champion":"black competition champion regalia with a dark red high collar and restrained metallic detail"
  };
  return "Create an original cinematic videogame character avatar based on this adult's reference portrait. "+
    "Keep their recognizable face, natural skin tone, facial proportions, hairstyle and expression. "+(costumes[style]||costumes["Arena Champion"])+
    ". Remove the original background and replace it with a near-black studio arena, subtle deep red rim light, "+
    "restrained dramatic contrast and realistic stylized game key-art rendering. Centered head and shoulders, "+
    "face clearly visible and not obscured, square composition, no text, no logos, no copied game characters or branded costumes.";
}
function arenaGenerateAvatar_(blob,style,cfg,playerId) {
  const type=blob.getContentType(), ext=type==="image/jpeg"?"jpg":type==="image/webp"?"webp":"png";
  const res=UrlFetchApp.fetch("https://api.openai.com/v1/images/edits",{
    method:"post",headers:{Authorization:"Bearer "+cfg.key},
    payload:{model:cfg.model,image:blob.setName("portrait."+ext),prompt:arenaAvatarPrompt_(style),size:"1024x1024",quality:"medium",output_format:"png",safety_identifier:playerId},
    muteHttpExceptions:true
  });
  if(res.getResponseCode()<200||res.getResponseCode()>=300) throw new Error("Image API error");
  const parsed=JSON.parse(res.getContentText()), b64=parsed.data&&parsed.data[0]&&parsed.data[0].b64_json;
  if(!b64)throw new Error("Missing generated image");
  return Utilities.newBlob(Utilities.base64Decode(b64),"image/png","arena.png");
}
function arenaUploadAvatar_(blob,playerId,cfg) {
  if(!/^C-[A-F0-9]{12}$/.test(playerId))throw new Error("Unexpected avatar ID");
  const ts=String(Math.floor(Date.now()/1000)), publicId="arena-2027/"+playerId;
  const params="overwrite=true&public_id="+publicId+"&timestamp="+ts;
  const sig=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_1,params+cfg.cloudSecret,Utilities.Charset.UTF_8)
    .map(b=>(b&255).toString(16).padStart(2,"0")).join("");
  const res=UrlFetchApp.fetch("https://api.cloudinary.com/v1_1/"+cfg.cloud+"/image/upload",{
    method:"post",payload:{file:blob.setName("avatar.png"),api_key:cfg.cloudKey,public_id:publicId,timestamp:ts,overwrite:"true",signature:sig},
    muteHttpExceptions:true
  });
  if(res.getResponseCode()<200||res.getResponseCode()>=300)throw new Error("Avatar hosting error");
  const body=JSON.parse(res.getContentText()), url=String(body.secure_url||"");
  const prefix="https://res.cloudinary.com/"+cfg.cloud+"/image/upload/";
  if(!url.startsWith(prefix))throw new Error("Unexpected hosting URL");
  return prefix+"c_fill,g_center,w_512,h_512,q_auto,f_auto/"+url.slice(prefix.length);
}
