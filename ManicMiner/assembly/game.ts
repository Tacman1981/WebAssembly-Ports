import {
  Color, Image, Graphics, createImage,
  filterTransparent, filterMono, filterReplaceColour,
  charNumericValue, hostRandom, hostNowMs,
  make2DIntArray, make2DBoolArray, make2DImageArray, make3DImageArray,
  makeStringArray, make2DStringArray, makeImageArray
} from "./gfx";

export function charToLowerCase(ch: i32): i32 {
  if (ch >= 65 && ch <= 90) return ch + 32;
  return ch;
}

export function strToCharArray(s: string): Array<i32> {
  let arr = new Array<i32>(s.length);
  for (let i = 0; i < s.length; i++) {
    arr[i] = s.charCodeAt(i);
  }
  return arr;
}

export function charArrayToString(arr: Array<i32>): string {
  let s = "";
  for (let i = 0; i < arr.length; i++) {
    s += String.fromCharCode(arr[i]);
  }
  return s;
}

export function strReplaceChar(s: string, oldCh: i32, newCh: i32): string {
  let oldStr = String.fromCharCode(oldCh);
  let newStr = String.fromCharCode(newCh);
  return s.replaceAll(oldStr, newStr);
}

export function makeActorArray(len: i32): Array<Actor> {
  let arr = new Array<Actor>(len);
  for (let i = 0; i < len; i++) {
    arr[i] = new Actor();
  }
  return arr;
}

export class systemInfo {
  static blockSize: i32 = 16;
  static cellSize: i32 = 2;
  static ScreenWidth: i32 = 512;
  static ScreenHeight: i32 = 384;
  static HalfScreenWidth: i32 = 256;
  static HalfScreenHeight: i32 = 192;
  static startTime: f64 = 0;

  nextColour(currentColor: Color): Color {
    if (currentColor.equals(Color.black)) return Color.white;
    if (currentColor.equals(Color.white)) return Color.yellow;
    if (currentColor.equals(Color.yellow)) return Color.cyan;
    if (currentColor.equals(Color.cyan)) return Color.green;
    if (currentColor.equals(Color.green)) return Color.magenta;
    if (currentColor.equals(Color.magenta)) return Color.red;
    if (currentColor.equals(Color.red)) return Color.blue;
    if (currentColor.equals(Color.blue)) return Color.black;
    return currentColor;
  }

  setTime(): void {
    systemInfo.startTime = hostNowMs();
  }

  timeDifference(): f64 {
    return hostNowMs() - systemInfo.startTime;
  }

  makeNumber(upperValue: i32): i32 {
    return i32(hostRandom() * f64(upperValue));
  }
}

export class Baddies {
  gameInfo: systemInfo = new systemInfo();
  Baddies: Array<Actor> = makeActorArray(12);
  baddieCount: i32 = 0;
  beamDirection: bool = true;
  constructor(level: Level, actorControl: ActorControl, levelControl: LevelControl) {

for (let counter: i32 =0; counter<12; counter++){
this.Baddies[counter]=new Actor();
}
this.grabBaddies(level, actorControl, levelControl);

  }
  upDateBaddiesImage(): void {

for (let counter: i32 =0; counter<this.baddieCount; counter++){
this.Baddies[counter].updateImage();
}

  }
  grabImage(actorControl: ActorControl): void {

for (let counter: i32 =0; counter<this.baddieCount; counter++){
this.Baddies[counter].currantImage=actorControl.StringToImage(this.Baddies[counter].actorData[this.Baddies[counter].direction][this.Baddies[counter].posCounter]);
this.Baddies[counter].currantImage=actorControl.setTrasparent(this.Baddies[counter].currantImage, DataControl.paper);
}

  }
  flashDataSetup(actorControl: ActorControl): void {

DataControl.colourLock=true;
DataControl.ink=Color.white;
DataControl.paper=Color.black;
for (let counter: i32 =0; counter<this.baddieCount; counter++){
for (let xcounter: i32 =0; xcounter<8; xcounter++){
for (let ocounter: i32 =0; ocounter<2; ocounter++){
for (let icounter: i32 =0; icounter<4; icounter++){
this.Baddies[counter].actorFlash[xcounter][ocounter][icounter]=this.Baddies[counter].animate[ocounter][icounter];
this.Baddies[counter].actorFlash[xcounter][ocounter][icounter]=actorControl.setMono(this.Baddies[counter].actorFlash[xcounter][ocounter][icounter], DataControl.paper, DataControl.ink);
}
}
DataControl.ink=this.gameInfo.nextColour(DataControl.ink);
}
}
DataControl.colourLock=false;

  }
  grabBaddies(level: Level, actorControl: ActorControl, levelControl: LevelControl): void {

let baddieCounter: i32 = 0;
let posCounter: i32 = 0;
let baddieInfo: string = levelControl.grabInfo(110, level.currentLevel);
switch(level.currentLevel){
case 17 : if(Level.gameDev=="Software Projects"){baddieInfo = strReplaceChar(baddieInfo, 88, 51);} break;
case 18 : if(Level.gameDev=="Software Projects"){baddieInfo = strReplaceChar(baddieInfo, 90, 52);} break;
}
while(posCounter<baddieInfo.length){
this.Baddies[baddieCounter].actorData = actorControl.grabImageString(baddieInfo.charCodeAt(posCounter));
switch(level.currentLevel){
case 19 : this.Baddies[baddieCounter].animate=actorControl.grabBaddie(baddieInfo.substring(posCounter, (posCounter+=1)), baddieInfo.substring((posCounter), (posCounter+=4)), 2); break;
default : this.Baddies[baddieCounter].animate=actorControl.grabBaddie(baddieInfo.substring(posCounter, (posCounter+=1)), baddieInfo.substring((posCounter), (posCounter+=4)), 1); break;
}
this.Baddies[baddieCounter].currantImage=this.Baddies[baddieCounter].animate[0][0];
let calcPos: i32 = 0;
for (let ocounter: i32 =0;ocounter<2; ocounter++){
for (let icounter: i32 =0; icounter<2; icounter++){
calcPos=I32.parseInt(baddieInfo.substring(posCounter, (posCounter+=3)));
this.Baddies[baddieCounter].maxMinPos[ocounter][icounter]=(calcPos*systemInfo.cellSize);
}
}
for (let counter: i32 =0; counter<2; counter++){
calcPos=I32.parseInt(baddieInfo.substring(posCounter, (posCounter+=3)));
this.Baddies[baddieCounter].posXY[counter]=(calcPos*systemInfo.cellSize);
}
switch(baddieInfo.charCodeAt(posCounter++)){
case 76 : this.Baddies[baddieCounter].direction=0; break;
case 82 : this.Baddies[baddieCounter].direction=1; break;
}
this.Baddies[baddieCounter].movementSpeed=charNumericValue(baddieInfo.charCodeAt(posCounter++));
baddieCounter++;
}
this.baddieCount=baddieCounter;
this.flashDataSetup(actorControl);

  }
  movement(moveCounter: i32, level: Level, stage: Stage, props: Props): void {

switch(level.currentLevel){
case 19: this.moveSolarBeam(stage);
this.movePosition(moveCounter); break;
case 14: if(moveCounter==1){this.moveSkyLab();} break;
case 12:
case 8 : this.moveKongBeast(props);
default : this.movePosition(moveCounter); break;
}

  }
  movePosition(moveCounter: i32): void {

for (let counter: i32 =0; counter<this.baddieCount; counter++){
if(moveCounter<=this.Baddies[counter].movementSpeed){
if(this.Baddies[counter].direction==0){
if(this.Baddies[counter].posXY[0]>this.Baddies[counter].maxMinPos[0][0]){this.Baddies[counter].movePos(108);}else
if(this.Baddies[counter].posXY[1]>this.Baddies[counter].maxMinPos[0][1]){this.Baddies[counter].movePos(117);}
else{this.Baddies[counter].direction=1;}
}else{
if(this.Baddies[counter].posXY[0]<this.Baddies[counter].maxMinPos[1][0]){this.Baddies[counter].movePos(114);}else
if(this.Baddies[counter].posXY[1]<this.Baddies[counter].maxMinPos[1][1]){this.Baddies[counter].movePos(100);}
else{this.Baddies[counter].direction=0;}
}
}
}

  }
  moveKongBeast(props: Props): void {

switch(props.buttonsLeft){
case 0 : this.Baddies[0].posXY[1]=256;
this.Baddies[1].posXY[1]=0; break;
case 1 : this.Baddies[2].maxMinPos[1][0]=(18*systemInfo.blockSize); break;
}

  }
  moveSolarBeam(stage: Stage): void {

let bposXY: Array<i32> = new Array<i32>(2);
let wallHit: bool = false;
bposXY[0]=23;
bposXY[1]=0;
this.beamDirection=true;
let tempHold: Array<i32> = strToCharArray(stage.levelInfo);
for (let counter: i32 =0; counter<stage.levelInfo.length; counter++){
if(tempHold[counter]==78){tempHold[counter]=79;}
}
tempHold[(bposXY[1]*32)+bposXY[0]]=78;
while((bposXY[0]>0)&&(bposXY[1]<15)&&(wallHit==false)){
for (let counter: i32 =0; counter<this.baddieCount; counter++){
if(this.checkBoundingBoxCollision(bposXY, this.Baddies[counter])==true){
if(this.beamDirection==true){this.beamDirection=false;}else{this.beamDirection=true;}
}
}
tempHold[(bposXY[1]*32)+bposXY[0]]=78;
if(this.beamDirection==true){bposXY[1]+=1;}else{bposXY[0]-=1;}
if((tempHold[(bposXY[1]*32)+bposXY[0]]!=79)&&(tempHold[(bposXY[1]*32)+bposXY[0]]!=111)){
wallHit=true;
}
}
stage.levelInfo = charArrayToString(tempHold);

  }
  checkBoundingBoxCollision(bbeamPos: Array<i32>, baddie: Actor): bool {

let hasHit: bool = false;
let BeamWH: i32 = systemInfo.blockSize;
let beamPos: Array<i32> = new Array<i32>(2);
beamPos[0] = bbeamPos[0]*systemInfo.blockSize;
beamPos[1] = bbeamPos[1]*systemInfo.blockSize;
if((beamPos[0]>=baddie.posXY[0])&&(beamPos[0]<=(baddie.posXY[0]+baddie.posWH[0]))){
if((beamPos[1]>=baddie.posXY[1])&&(beamPos[1]<=(baddie.posXY[1]+baddie.posWH[1]))){hasHit=true;}
if((beamPos[1]+BeamWH>=baddie.posXY[1])&&((beamPos[1]+BeamWH)<=(baddie.posXY[1]+baddie.posWH[1]))){hasHit=true;}
}
if((beamPos[0]+BeamWH>=baddie.posXY[0])&&((beamPos[0]+BeamWH)<=(baddie.posXY[0]+baddie.posWH[0]))){
if((beamPos[1]>=baddie.posXY[1])&&(beamPos[1]<=(baddie.posXY[1]+baddie.posWH[1]))){hasHit=true;}
if((beamPos[1]+BeamWH>=baddie.posXY[1])&&((beamPos[1]+BeamWH)<=(baddie.posXY[1]+baddie.posWH[1]))){hasHit=true;}
}
return hasHit;

  }
  moveSkyLab(): void {

for (let icounter: i32 =0; icounter<3; icounter++){
if(this.Baddies[icounter].posCounter!=4){
if(this.Baddies[icounter].posXY[1]<this.Baddies[icounter].maxMinPos[1][1]){
for (let mcounter: i32 =0; mcounter<this.Baddies[icounter].movementSpeed; mcounter++){
this.Baddies[icounter].movePos(100);
this.Baddies[icounter].updateImage();
}
}else{this.shiftImage(icounter, icounter+3);}
}else{this.moveSkyLabExplosion(icounter+3);}
}

  }
  shiftImage(oldIndex: i32, newIndex: i32): void {

this.Baddies[oldIndex].posCounter=4;
this.Baddies[newIndex].posXY[0]=this.Baddies[oldIndex].posXY[0];
this.Baddies[newIndex].posXY[1]=this.Baddies[oldIndex].posXY[1];
this.Baddies[oldIndex].posXY[0]=-900;
this.Baddies[oldIndex].posXY[1]=-900;

  }
  resetSkyLab(icounter: i32): void {

this.Baddies[icounter].posXY[1]=this.Baddies[icounter].maxMinPos[0][1];
this.Baddies[icounter].posXY[0]+=8*systemInfo.blockSize;
if(this.Baddies[icounter].posXY[0]>(systemInfo.blockSize*32)){
this.Baddies[icounter].posXY[0]=(icounter*(systemInfo.blockSize*2))+systemInfo.blockSize;
}

  }
  moveSkyLabExplosion(icounter: i32): void {

if(this.Baddies[icounter].posCounter!=4){
this.Baddies[icounter].updateImage();
if(this.Baddies[icounter].posCounter==0){this.shiftImage(icounter, icounter+3);}
}else if(this.Baddies[icounter+3].posCounter!=4){
this.Baddies[icounter+3].updateImage();
if(this.Baddies[icounter+3].posCounter==0){this.shiftImage(icounter+3, icounter-3);}
}
if(this.Baddies[icounter+3].posCounter==4){
for (let counter: i32 =icounter-3; counter<icounter+6; counter+=3){this.Baddies[counter].posCounter=0;}
this.resetSkyLab(icounter-3);
}

  }
}

export class LevelCollision {
  gameInfo: systemInfo = new systemInfo();
  constructor() {


  }
  findPos(will: Willy, extraX: i32, extraY: i32, shiftX: i32, shiftY: i32): Array<i32> {

let XposXY: Array<i32> = new Array<i32>(2);
let xPos: i32 = will.posXY[0]+will.skipPixels;
let yPos: i32 = will.posXY[1];
let addY: i32 = ((will.posWH[1]/2)*extraY)+shiftY;
let addX: i32 = ((will.posWH[0]/2)*extraX)+shiftX;
XposXY[0] = (xPos+addX)/systemInfo.blockSize;
XposXY[1] = (yPos+addY)/systemInfo.blockSize;
return XposXY;

  }
  checkJump(will: Willy, stage: Stage, level: Level): Willy {

if(level.currentLevel!=20){
let mapXY: Array<Array<i32>> = make2DIntArray(3, 2);
let valueHolder: Array<i32> = new Array<i32>(3);
mapXY[0]=this.findPos(will, 0, 0, 2, -1);
mapXY[1]=this.findPos(will, 1, 0, 0, -1);
mapXY[2]=this.findPos(will, 2, 0, -2, -1);
for (let counter: i32 =0; counter<3; counter++){
valueHolder[counter]=stage.mapInfo(mapXY[counter][0], mapXY[counter][1]);
}
if(this.orHolds(valueHolder, 87)){will.endJump=true;}
else{if(will.moveArray[0][0]==false){will.endJump=false;}}
}
return will;

  }
  levelHit(will: Willy, whichRun: i32, stage: Stage, props: Props, level: Level): Willy {

let mapXY: Array<Array<i32>> = make2DIntArray(3, 2);
mapXY[0]=this.findPos(will, 0, 0, 2, 0);
mapXY[1]=this.findPos(will, 1, 0, 0, 0);
mapXY[2]=this.findPos(will, 2, 0, -2, 0);
will=this.stageHit(mapXY, 0, will, stage, level, whichRun);
will=this.propHit(mapXY, 0, will, stage, props, level);
mapXY[0]=this.findPos(will, 0, 2, 2, 0);
mapXY[1]=this.findPos(will, 1, 2, 0, 0);
mapXY[2]=this.findPos(will, 2, 2, -2, 0);
will=this.stageHit(mapXY, 1, will, stage, level, whichRun);
will=this.propHit(mapXY, 1, will, stage, props, level);
mapXY[0]=this.findPos(will, 0, 0, 0, 1);
mapXY[1]=this.findPos(will, 0, 1, 0, 0);
mapXY[2]=this.findPos(will, 0, 2, 0, -1);
will=this.stageHit(mapXY, 2, will, stage, level, whichRun);
will=this.propHit(mapXY, 2, will, stage, props, level);
mapXY[0]=this.findPos(will, 2, 0, 0, 1);
mapXY[1]=this.findPos(will, 2, 1, 0, 0);
mapXY[2]=this.findPos(will, 2, 2, 0, -1);
will=this.stageHit(mapXY, 3, will, stage, level, whichRun);
will=this.propHit(mapXY, 3, will, stage, props, level);
will=this.checkJump(will, stage, level);
return will;

  }
  orHolds(Holdee: Array<i32>, holder: i32): bool {

let isHolding: bool = false;
for (let counter: i32 =0; counter<3; counter++){
if(Holdee[counter]==holder){isHolding=true;}
}
return isHolding;

  }
  andHolds(Holdee: Array<i32>, holder: i32): bool {

let isHolding: bool = true;
for (let counter: i32 =0; counter<3; counter++){
if(Holdee[counter]!=holder){isHolding=false;}
}
return isHolding;

  }
  onlyHolds(Holdee: Array<i32>, holder: i32, holder2: i32): bool {

let isHolding: bool = true;
for (let counter: i32 =0; counter<3; counter++){
if((Holdee[counter]!=holder)&&(Holdee[counter]!=holder2)){isHolding=false;}
}
return isHolding;

  }
  propHit(mapXY: Array<Array<i32>>, hitPos: i32, will: Willy, stage: Stage, props: Props, level: Level): Willy {

let tempXY: Array<i32> = [0,0];
let valueHolder: Array<i32> = new Array<i32>(3);
for (let counter: i32 =0; counter<3; counter++){
valueHolder[counter]=stage.mapInfo(mapXY[counter][0], mapXY[counter][1]);
}
if((hitPos==0)||(hitPos==2)){
if((valueHolder[0]==68)||(valueHolder[1]==68)){
this.resolveDoor(level, props);
}
}
if(this.orHolds(valueHolder, 75)){
if(valueHolder[0]==75){tempXY=mapXY[0];}
if(valueHolder[1]==75){tempXY=mapXY[1];}
if(valueHolder[2]==75){tempXY=mapXY[2];}
this.resolveKey(tempXY, stage, props, level);
}
if(this.orHolds(valueHolder, 88)){
if(valueHolder[0]==88){tempXY=mapXY[0];}
if(valueHolder[1]==88){tempXY=mapXY[1];}
if(valueHolder[2]==88){tempXY=mapXY[2];}
this.resolveSwitch(tempXY, stage, props);
}
if(this.orHolds(valueHolder, 78)){will.hasHit=true;}
if(this.orHolds(valueHolder, 110)){will.hasHit=true;}
return will;

  }
  stageHit(mapXY: Array<Array<i32>>, hitPos: i32, will: Willy, stage: Stage, level: Level, whichRun: i32): Willy {

let tempXY: Array<i32> = [0,0];
let valueHolder: Array<i32> = new Array<i32>(3);
for (let counter: i32 =0; counter<3; counter++){
valueHolder[counter]=stage.mapInfo(mapXY[counter][0], mapXY[counter][1]);
}
if( (this.orHolds(valueHolder, 83)) || (this.orHolds(valueHolder, 115)) ){
for (let counter: i32 =0; counter<3; counter++){
if(valueHolder[counter]==83){valueHolder[counter]=stage.sType[0];}
if(valueHolder[counter]==115){valueHolder[counter]=stage.sType[1];}
}
}
if(hitPos==1){
if(this.onlyHolds(valueHolder, 79, 68)){will=this.resolveFalling(will);}else
if(this.andHolds(valueHolder, 79)){will=this.resolveFalling(will);}else
if(this.andHolds(valueHolder, 79)){will=this.resolveFalling(will);}else
if(this.andHolds(valueHolder, 111)){will=this.resolveFalling(will);}
if(this.orHolds(valueHolder, 87)){will=this.resolveFloor(will);}
if(this.orHolds(valueHolder, 70)){will=this.resolveFloor(will);}
if(this.orHolds(valueHolder, 67)){will=this.resolveConveyer(will, stage.conveyerDirection);}else{will.onConveyer=false;}
for (let counter: i32 =8; counter>0; counter--){
if( (this.orHolds(valueHolder, (counter).toString().charCodeAt(0))) && (whichRun==1) ){
if(valueHolder[0]==(counter).toString().charCodeAt(0)){
tempXY=mapXY[0];
will=this.resolveCrumblingFloor(will, tempXY, counter, stage);
}
if(valueHolder[1]==(counter).toString().charCodeAt(0)&&(mapXY[0]!=mapXY[1])){
tempXY=mapXY[1];
will=this.resolveCrumblingFloor(will, tempXY, counter, stage);
}
if(valueHolder[2]==(counter).toString().charCodeAt(0)&&(mapXY[1]!=mapXY[2])){
tempXY=mapXY[2];
will=this.resolveCrumblingFloor(will, tempXY, counter, stage);
}
}
}
}
if(this.orHolds(valueHolder, 87)){
if(hitPos!=1){this.resolveWall(will, hitPos);}
}else{will.moveArray[1][hitPos]=false;}
return will;

  }
  resolveFloor(will: Willy): Willy {

if((will.moveArray[0][0]==true)&&(will.jumpCounter>will.jumpMid)){ 
if((will.posXY[1]+will.posWH[1])%systemInfo.blockSize==0){ 
will.endJump=true;
}
}
will.isFalling=false;
if(will.fallCounter>32){will.hasHit=true;}
will.fallCounter=0;
return will;

  }
  resolveDoor(level: Level, props: Props): void {

if(props.keysLeft<=0){
level.levelComplete=true;
}

  }
  resolveFalling(will: Willy): Willy {

if(will.moveArray[0][0]==false){ 
will.isFalling=true;
will.movePos(100);
will.fallCounter++;
will.keepMoving=32;
}
return will;

  }
  resolveKey(mapXY: Array<i32>, stage: Stage, props: Props, level: Level): void {

stage.setMap(mapXY, 79);
props.keysLeft--;
level.updateScore();

  }
  resolveSwitch(mapXY: Array<i32>, stage: Stage, props: Props): void {

let charToFind: i32 = 83;
stage.setMap(mapXY, 120);
let counter: Array<i32> = new Array<i32>(2);
if(props.buttonsLeft==1){charToFind = charToLowerCase(charToFind);}
for(counter[0]=0; counter[0]<16; counter[0]++){
for(counter[1]=0; counter[1]<32; counter[1]++){
if(stage.levelInfo.charCodeAt( (counter[0]*32)+counter[1])==charToFind){
stage.setMap(counter, 79);
}
}
}
props.buttonsLeft--;

  }
  resolveCrumblingFloor(will: Willy, mapXY: Array<i32>, holder: i32, stage: Stage): Willy {

let temp: i32 = 0;
this.resolveFloor(will);
if(will.moveArray[0][0]==false){
will.fallCounter=0;
holder--;
temp = (holder).toString().charCodeAt(0);
if(holder==0){
stage.setMap(mapXY, 79);
if(mapXY[1]<16){mapXY[1]+=1;}
if(stage.mapInfo(mapXY[0], mapXY[1])==111){stage.setMap(mapXY, 79);}
if(mapXY[1]<16){mapXY[1]-=1;}
}else{stage.setMap(mapXY, temp);}
}else{
this.resolveFloor(will);
}
return will;

  }
  resolveWall(will: Willy, hitPos: i32): Willy {

will.moveArray[1][hitPos]=true; 
if(hitPos==0){ 
if((will.moveArray[0][0]==true)&&(will.jumpCounter<=will.jumpMid)){
will.endJump=true;
will.keepMoving=32; 
}
}else{
will.moveArray[1][hitPos]=true;
}
return will;

  }
  resolveConveyer(will: Willy, conveyerDirection: i32): Willy {

this.resolveFloor(will);
if((will.moveArray[0][0]==false)&&(will.endJump==false)){
if(conveyerDirection==108){
if((will.moveArray[0][4]==false)||(will.onConveyer==true)){
will.movePos(108);
will.keepMoving=108;
will.direction=0;
will.onConveyer=true;
will.updateImage();
}else{
will.keepMoving=32;
}
}else
if(conveyerDirection==114){
if((will.moveArray[0][3]==false)||(will.onConveyer==true)){
will.movePos(114);
will.keepMoving=114;
will.direction=1;
will.onConveyer=true;
}else{
will.keepMoving=32;
}
}
}
return will;

  }
}

export class ActorCollision {
  gameInfo: systemInfo = new systemInfo();
  willyPosXY: Array<i32> = new Array<i32>(2);
  baddiePosXY: Array<i32> = new Array<i32>(2);
  boxSize: Array<i32> = new Array<i32>(4);
  boxWH: Array<i32> = new Array<i32>(2);
  constructor() {


  }
  ActorHit(willy: Willy, baddies: Baddies): bool {

let hasHit: bool = false;
for (let counter: i32 =0; counter<baddies.baddieCount; counter++){
if(this.baddieCollision(willy, baddies.Baddies[counter])==true){hasHit=true;}
}
return hasHit;

  }
  baddieCollision(willy: Willy, baddie: Actor): bool {

let hasHit: bool = false;
if(this.checkBoundingBoxCollision(willy, baddie)==true){ 
this.findCollisionBoxXYValues(willy, baddie); 
this.convertFromScreenPosToStringPos(willy, baddie); 
if(this.checkGuardianCollision(willy, baddie)==true){hasHit=true;}
}
return hasHit;

  }
  checkGuardianCollision(will: Willy, bad: Actor): bool {

let hasHit: bool = false;
let baddieStore: Array<Array<i32>> = make2DIntArray(16, 16);
let willyStore: Array<Array<i32>> = make2DIntArray(16, 16);
for (let counter: i32 =0; counter<16; counter++){
for (let icounter: i32 =0; icounter<16; icounter++){
willyStore[counter][icounter]=will.actorData[will.direction][will.posCounter].charCodeAt((counter*16)+icounter);
baddieStore[counter][icounter]=bad.actorData[bad.direction][bad.posCounter].charCodeAt((counter*16)+icounter);
}
}
let tempString: string = "";
let tempString2: string = "";
for (let ycounter: i32 =0; ycounter<this.boxWH[1]; ycounter++){
for (let xcounter: i32 =0; xcounter<this.boxWH[0]; xcounter++){
tempString+=(willyStore[this.willyPosXY[1]+ycounter][this.willyPosXY[0]+xcounter]).toString();
tempString2+=(baddieStore[this.baddiePosXY[1]+ycounter][this.baddiePosXY[0]+xcounter]).toString();
if(baddieStore[this.baddiePosXY[1]+ycounter][this.baddiePosXY[0]+xcounter]==49){
if(willyStore[this.willyPosXY[1]+ycounter][this.willyPosXY[0]+xcounter]==49){
hasHit=true;
xcounter=this.boxWH[0]+1;
ycounter=this.boxWH[1]+1;
}
}
}
tempString="";
tempString2="";
}
return hasHit;

  }
  convertFromScreenPosToStringPos(willy: Willy, baddie: Actor): void {

this.boxWH[0]=(this.boxSize[2]-this.boxSize[0])/systemInfo.cellSize;
this.boxWH[1]=(this.boxSize[3]-this.boxSize[1])/systemInfo.cellSize;
this.boxWH[0]--;
this.boxWH[1]--;
for (let counter: i32 =0; counter<2; counter++){
if(baddie.posXY[counter]<willy.posXY[counter]){
this.baddiePosXY[counter]=(15-this.boxWH[counter]);
this.willyPosXY[counter]=0;
}else{
this.willyPosXY[counter]=(15-this.boxWH[counter]);
this.baddiePosXY[counter]=0;
}
}

  }
  findCollisionBoxXYValues(willy: Willy, baddie: Actor): void {

if(baddie.posXY[0]<willy.posXY[0]){this.boxSize[0]=willy.posXY[0];}else{this.boxSize[0]=baddie.posXY[0];}
if(baddie.posXY[1]<willy.posXY[1]){this.boxSize[1]=willy.posXY[1];}else{this.boxSize[1]=baddie.posXY[1];}
if(baddie.posXY[0]<willy.posXY[0]){this.boxSize[2]=baddie.posXY[0]+32;}else{this.boxSize[2]=willy.posXY[0]+32;}
if(baddie.posXY[1]<willy.posXY[1]){this.boxSize[3]=baddie.posXY[1]+32;}else{this.boxSize[3]=willy.posXY[1]+32;}

  }
  checkBoundingBoxCollision(willy: Willy, baddie: Actor): bool {

let hasHit: bool = false;
let plusValue: i32 = 0;
for (let counter: i32 =0; counter<2; counter++){
if((willy.posXY[0]+plusValue>=baddie.posXY[0])&&(willy.posXY[0]+plusValue<=(baddie.posXY[0]+32))){
if((willy.posXY[1]>=baddie.posXY[1])&&(willy.posXY[1]<=(baddie.posXY[1]+32))){
hasHit=true;
}
if((willy.posXY[1]+32>=baddie.posXY[1])&&((willy.posXY[1]+32)<=(baddie.posXY[1]+32))){
hasHit=true;
}
}
plusValue=32;
}
return hasHit;

  }
}

export class Willy extends Actor {
  livesImage: Array<Image | null> = makeImageArray(4);
  willyType: i32 = 43;
  livesCounter: i32 = 0;
  lives: i32 = 0;
  fallCounter: i32 = 0;
  updateCounter: i32 = 0;
  constructor(level: Level, actorControl: ActorControl, levelControl: LevelControl) {
    super();

this.skipPixels = systemInfo.cellSize*3;
this.posWH[1] = (systemInfo.blockSize*2);
this.posWH[0] = (systemInfo.blockSize*2)-(this.skipPixels*2);
this.livesCounter = 0;
this.lives = 2;
this.animate = actorControl.grabWilly("b0c0", this.willyType);
for (let counter: i32 =0; counter<4; counter++){
this.livesImage[counter]=this.animate[1][counter];
}
this.actorData = actorControl.grabImageString(this.willyType);
this.animate = actorControl.grabWilly("bowd", this.willyType);
this.initPos(level, levelControl);
this.flashDataSetup(actorControl);

  }
  setWillyImage(colour: string, type: i32, actorControl: ActorControl): void {

this.willyType=type;
this.animate = actorControl.grabWilly(colour, this.willyType);

  }
  grabImage(actorControl: ActorControl): void {

this.currantImage=actorControl.StringToImage(this.actorData[this.direction][this.posCounter]);
this.currantImage=actorControl.setTrasparent(this.currantImage, DataControl.paper);

  }
  grabImageFrame(direction: i32, frame: i32, actorControl: ActorControl): void {

this.currantImage=actorControl.StringToImage(this.actorData[direction][frame]);
this.currantImage=actorControl.setTrasparent(this.currantImage, DataControl.paper);

  }
  initPos(level: Level, levelControl: LevelControl): void {

let whichImage: Array<i32> = new Array<i32>(2);
let tempString: string = "";
tempString = levelControl.grabStartPos(level.currentLevel);
this.posXY[0]=I32.parseInt(tempString.substring(0, 3));
this.posXY[1]=I32.parseInt(tempString.substring(3, 6));
this.posXY[0]*=systemInfo.cellSize;
this.posXY[1]*=systemInfo.cellSize;
if(tempString.charCodeAt(6)==76){whichImage[0]=0;}else{whichImage[0]=1;}
whichImage[1]=I32.parseInt(tempString.substring(7, 8));
this.currantImage = this.animate[whichImage[0]][whichImage[1]];
this.clearJump();
this.clearMoves();

  }
  flashDataSetup(actorControl: ActorControl): void {

DataControl.colourLock=true;
DataControl.ink=Color.white;
for (let xcounter: i32 =0; xcounter<8; xcounter++){
for (let ocounter: i32 =0; ocounter<2; ocounter++){
for (let icounter: i32 =0; icounter<4; icounter++){
this.actorFlash[xcounter][ocounter][icounter]=this.animate[ocounter][icounter];
this.actorFlash[xcounter][ocounter][icounter]=actorControl.setMono(this.actorFlash[xcounter][ocounter][icounter], DataControl.paper, DataControl.ink);
}
}
DataControl.ink=this.gameInfo.nextColour(DataControl.ink);
}
DataControl.colourLock=false;

  }
  animateLives(timerCount: i32): void {

if(timerCount%2==0){
if(this.livesCounter>=3){this.livesCounter=0;}else{this.livesCounter++;}
}

  }
  willyMove(): void {

if((this.move()==true)||(this.onConveyer==true)){this.updateCounter++;}
if(this.updateCounter==2){this.updateCounter=0; this.nextImage();}

  }
  nextImage(): void {

if((this.keepMoving!=32)&&((this.moveArray[0][0]==true)||(this.isFalling==true))){
this.updateImage();
}else
if( (((this.moveArray[0][3]==true)||(this.moveArray[0][4]==true))&&(this.moveArray[0][0]==false))||(this.keepMoving!=32) ){
if((this.moveArray[1][1]==false)&&(this.moveArray[1][0]==false)&&(this.moveArray[1][2]==false)&&(this.moveArray[1][3]==false)&&(this.isFalling==false)){
this.updateImage();
}
}

  }
}

export class Actor {
  gameInfo: systemInfo = new systemInfo();
  currantImage: Image | null = null;
  animate: Array<Array<Image | null>> = make2DImageArray(2, 4);
  actorFlash: Array<Array<Array<Image | null>>> = make3DImageArray(8, 2, 4);
  actorData: Array<Array<string>> = make2DStringArray(2, 4);
  posXY: Array<i32> = new Array<i32>(2);
  posWH: Array<i32> = new Array<i32>(2);
  moveArray: Array<Array<bool>> = make2DBoolArray(2, 5);
  hitStore: Array<Array<i32>> = make2DIntArray(4, 3);
  currentPos: i32 = 0;
  direction: i32 = 0;
  moveType: bool = false;
  skipPixels: i32 = 0;
  posCounter: i32 = 0;
  jumpCounter: i32 = 0;
  keepMoving: i32 = 0;
  isFalling: bool = false;
  hasHit: bool = false;
  onConveyer: bool = false;
  movementSpeed: i32 = 0;
  maxMinPos: Array<Array<i32>> = make2DIntArray(2, 2);
  doLoop: bool = false;
  moveCounter: i32 = 0;
  jumpMax: i32 = 36;
  jumpMid: i32 = 8;
  valueHolder: Array<i32> = new Array<i32>(3);
  endJump: bool = false;
  constructor() {

for (let outerCounter: i32 =0; outerCounter<2; outerCounter++){
for (let innerCounter: i32 =0; innerCounter<5; innerCounter++){
this.moveArray[outerCounter][innerCounter]=false;
}
}
this.moveType=false;
this.direction=0;
this.isFalling=false;
this.posCounter=0;
this.jumpCounter=0;
this.keepMoving = 32;
this.currentPos=0;
this.movementSpeed=0;
this.doLoop=true;
this.posWH[0]=systemInfo.blockSize*2;
this.posWH[1]=systemInfo.blockSize*2;
this.hasHit=false;

  }
  move(): bool {

let hasMoved: bool = false;
if((this.moveArray[0][0]==false)&&(this.isFalling==false)&&(this.onConveyer==false)){
if(this.moveArray[0][3]==true){this.setDir(); this.movePos(108); hasMoved=true;}
if(this.moveArray[0][4]==true){this.setDir(); this.movePos(114); hasMoved=true;}
if(this.moveArray[0][1]==true){this.setDir(); this.movePos(117); hasMoved=true;}
if(this.moveArray[0][2]==true){this.setDir(); this.movePos(100); hasMoved=true;}
}else{
if(this.isFalling==true){this.moveArray[0][0]=false;}
if((this.moveArray[0][0]==true)&&(this.isFalling==false)){this.jump(); hasMoved=true;}
}
return hasMoved;

  }
  clearMoves(): void {

for (let ocounter: i32 =0; ocounter<2; ocounter++){
for (let icounter: i32 =0; icounter<4; icounter++){
this.moveArray[ocounter][icounter]=false;
}
}
this.keepMoving=32;

  }
  clearJump(): void {

this.jumpCounter=0;
this.moveArray[0][0]=false;
this.keepMoving=32;
this.endJump=false;

  }
  movePos(direction: i32): void {

switch(direction){
case 117 : if(this.moveArray[1][0]==false){this.posXY[1]-=systemInfo.cellSize;} break;
case 100 : if(this.moveArray[1][1]==false){this.posXY[1]+=systemInfo.cellSize;} break;
case 108 : if(this.moveArray[1][2]==false){this.posXY[0]-=systemInfo.cellSize;} break;
case 114 : if(this.moveArray[1][3]==false){this.posXY[0]+=systemInfo.cellSize;} break;
}

  }
  setDir(): void {

if(this.moveType==false){
if(this.moveArray[0][3]==true){this.direction=0;}
if(this.moveArray[0][4]==true){this.direction=1;}
}else{
if(this.moveArray[0][1]==true){this.direction=0;}
if(this.moveArray[0][2]==true){this.direction=1;}
}

  }
  jump(): void {

if(this.isFalling==false){
if(this.jumpCounter==0){this.jumpInit();}
if(this.endJump==false){if(this.jumpCounter<=this.jumpMax){this.jumpMove();}}
if((this.jumpCounter>this.jumpMax)||(this.endJump==true)){this.jumpConclude();}
}

  }
  jumpInit(): void {

if(this.onConveyer==false){
if(this.moveArray[0][3]==true){this.keepMoving=108;}
if(this.moveArray[0][4]==true){this.keepMoving=114;}
this.setDir();
}

  }
  jumpMove(): void {

if(this.keepMoving==108){this.movePos(108);}else
if(this.keepMoving==114){this.movePos(114);}
if(this.jumpCounter<16){
this.movePos(117);
if(this.jumpCounter<4){
this.movePos(117);
}
}else
if(this.jumpCounter>20){
if(this.endJump==false){this.movePos(100);}
if(this.jumpCounter>32){
if(this.endJump==false){this.movePos(100);}
}
}
this.jumpCounter++;

  }
  jumpConclude(): void {

this.jumpCounter=0;
this.moveArray[0][0]=false;
this.keepMoving=32;
this.endJump=false;

  }
  updateImage(): void {

if(this.posCounter>=3){this.posCounter=0;}else{this.posCounter++;}
this.currantImage=this.animate[this.direction][this.posCounter];

  }
}

export class Stage {
  gameInfo: systemInfo = new systemInfo();
  levelInfo: string = "";
  stageInfo: string = "";
  backgroundColour: Color = Color.black;
  conveyer: Image | null = null;
  background: Image | null = null;
  wall: Image | null = null;
  floor: Image | null = null;
  crumblingfloor: Image | null = null;
  spare: Array<Image | null> = makeImageArray(2);
  conveyerStore: Array<Image | null> = makeImageArray(4);
  conveyerDirection: i32 = 0;
  sType: Array<i32> = new Array<i32>(2);
  posCounter: i32 = 0;
  constructor(level: Level, levelControl: LevelControl, stageControl: StageControl) {

this.initStage(level, levelControl, stageControl);

  }
  initStage(level: Level, levelControl: LevelControl, stageControl: StageControl): void {

this.variableInit();
this.levelDataSetup(level, levelControl, stageControl);

  }
  variableInit(): void {

this.posCounter=0;
this.conveyerDirection=108;
this.backgroundColour = Color.black;
this.sType[0]=79;
this.sType[1]=79;

  }
  flashDataSetup(stageControl: StageControl, paper: Color, ink: Color): void {

DataControl.colourLock=true;
DataControl.ink=ink;
DataControl.paper=paper;
let conveyerStore2: Array<Image | null> = makeImageArray(4);
this.wall=stageControl.grabSetPiece(this.stageInfo.substring(6, 8), this.stageInfo.substring(8, 12));
this.floor=stageControl.grabSetPiece(this.stageInfo.substring(12, 14), this.stageInfo.substring(14, 18));
this.crumblingfloor=stageControl.grabSetPiece(this.stageInfo.substring(18, 20), this.stageInfo.substring(20, 24));
this.conveyer=stageControl.grabConveyerFrame(this.stageInfo.substring(24, 26), this.stageInfo.substring(26, 30), this.posCounter);
this.spare[0]=stageControl.grabSetPiece(this.stageInfo.substring(31, 33), this.stageInfo.substring(33, 37));
this.spare[1]=stageControl.grabSetPiece(this.stageInfo.substring(37, 39), this.stageInfo.substring(39, 43));
DataControl.colourLock=false;

  }
  levelDataSetup(level: Level, levelControl: LevelControl, stageControl: StageControl): void {

this.levelInfo = levelControl.grabInfo(109, level.currentLevel);
this.stageInfo = levelControl.grabInfo(115, level.currentLevel);
this.backgroundColour = stageControl.colourGrab(this.stageInfo.substring(2, 6));
this.background = stageControl.grabSetPiece(this.stageInfo.substring(0, 2), this.stageInfo.substring(2, 6));
this.wall = stageControl.grabSetPiece(this.stageInfo.substring(6, 8), this.stageInfo.substring(8, 12));
this.floor = stageControl.grabSetPiece(this.stageInfo.substring(12, 14), this.stageInfo.substring(14, 18));
this.crumblingfloor = stageControl.grabSetPiece(this.stageInfo.substring(18, 20), this.stageInfo.substring(20, 24));
this.conveyerStore = stageControl.grabConveyer(this.stageInfo.substring(24, 26), this.stageInfo.substring(26, 30));
this.conveyerDirection = charToLowerCase(this.stageInfo.charCodeAt(30));
this.sType[0] = this.stageInfo.charCodeAt(31);
this.spare[0] = stageControl.grabSetPiece(this.stageInfo.substring(31, 33), this.stageInfo.substring(33, 37));
this.sType[1] = this.stageInfo.charCodeAt(37);
this.spare[1] = stageControl.grabSetPiece(this.stageInfo.substring(37, 39), this.stageInfo.substring(39, 43));

  }
  moveConveyer(): void {

switch(this.conveyerDirection){
case 108 : if(this.posCounter<=0){this.posCounter=2;}else{this.posCounter--;} break;
case 114 : if(this.posCounter>=2){this.posCounter=0;}else{this.posCounter++;} break;
}
this.conveyer = this.conveyerStore[this.posCounter];

  }
  mapInfo(posX: i32, posY: i32): i32 {

let counter: i32 = (posY*32)+posX;
return this.levelInfo.charCodeAt(counter);

  }
  setMap(posXY: Array<i32>, value: i32): void {

let temp: Array<i32> | null = null;
let counter: i32 = (posXY[1]*32)+posXY[0];
temp = strToCharArray(this.levelInfo);
temp[counter]=value;
this.levelInfo = charArrayToString(temp);

  }
  setYPos(index: i32, posY: i32): i32 {

let crumbleHolder: i32 = charNumericValue(this.levelInfo.charCodeAt(index));
let yPos: i32 = posY+systemInfo.blockSize;
yPos -= crumbleHolder*(systemInfo.blockSize/8);
return yPos;

  }
}

export class DrawGame {
  gameInfo: systemInfo = new systemInfo();
  banner: Banner = new Banner();
  constructor() {


  }
  drawGameOverText(g: Graphics, messColour: Color): Graphics {

return this.banner.setBannerColored((systemInfo.cellSize*88), (systemInfo.cellSize*64), "Game Over", g, messColour);

  }
  drawLoadingScreen(g: Graphics, whichScreen: i32): Graphics {

g.setColor(Color.black);
g.fillRect(0, 0, systemInfo.ScreenWidth, systemInfo.ScreenHeight);
switch(whichScreen){
case 0 : g.setColor(Color.red);
g=this.banner.altSetBanner(16*systemInfo.cellSize, 72*systemInfo.cellSize, 8, "M", g);
g.setColor(Color.yellow);
g=this.banner.altSetBanner(64*systemInfo.cellSize, 80*systemInfo.cellSize, 8, "A", g);
g.setColor(Color.green);
g=this.banner.altSetBanner(112*systemInfo.cellSize, 72*systemInfo.cellSize, 8, "N", g);
g.setColor(Color.cyan);
g=this.banner.altSetBanner(152*systemInfo.cellSize, 88*systemInfo.cellSize, 8, "I", g);
g.setColor(Color.magenta);
g=this.banner.altSetBanner(192*systemInfo.cellSize, 80*systemInfo.cellSize, 8, "C", g);
break;
case 1 : g.setColor(Color.cyan);
g=this.banner.altSetBanner(16*systemInfo.cellSize, 88*systemInfo.cellSize, 8, "M", g);
g.setColor(Color.magenta);
g=this.banner.altSetBanner(56*systemInfo.cellSize, 72*systemInfo.cellSize, 8, "I", g);
g.setColor(Color.red);
g=this.banner.altSetBanner(96*systemInfo.cellSize, 80*systemInfo.cellSize, 8, "N", g);
g.setColor(Color.yellow);
g=this.banner.altSetBanner(144*systemInfo.cellSize, 72*systemInfo.cellSize, 8, "E", g);
g.setColor(Color.green);
g=this.banner.altSetBanner(192*systemInfo.cellSize, 88*systemInfo.cellSize, 8, "R", g);
break;
}
g.setColor(Color.white);
g=this.banner.setBanner(20*systemInfo.cellSize, 180*systemInfo.cellSize, "(press any key when ready)", g);
return g;

  }
  drawScreenBase(g: Graphics): Graphics {

let tempX: i32 = systemInfo.blockSize*10;
let tempY: i32 = (systemInfo.blockSize*16);
let barColour: Color = Color.yellow.darker();
g.setColor(barColour);
g.fillRect(0, tempY, systemInfo.ScreenWidth, systemInfo.blockSize);
tempY=systemInfo.blockSize*17;
tempX=systemInfo.blockSize*10;
g.setColor(Color.red);
g.fillRect(0, tempY, tempX, systemInfo.blockSize);
g.setColor(Color.green);
g.fillRect(tempX, tempY, systemInfo.blockSize*22, systemInfo.blockSize);
tempY = systemInfo.blockSize*18;
g.setColor(Color.black);
g.fillRect(0, tempY, systemInfo.ScreenWidth, (systemInfo.blockSize*6));
return g;

  }
  setScore(score: i32): string {

let tempString: string = (score).toString();
let scoreLength: i32 = tempString.length;
for (let counter: i32 =0; counter<(6-scoreLength); counter++){
tempString="0"+tempString;
}
return tempString;

  }
  drawScore(g: Graphics, level: Level): Graphics {

let tempString: string = "";
tempString = "High Score ";
tempString+= this.setScore(level.highscore);
tempString+= " Score ";
tempString+= this.setScore(level.score);
g.setColor(Color.yellow);
g=this.banner.setBanner(0, systemInfo.blockSize*19, tempString, g);
return g;

  }
  drawLives(g: Graphics, willy: Willy, level: Level, cheats: Cheats): Graphics {

let tempY: i32 = systemInfo.blockSize*21;
let tempX: i32 = (systemInfo.cellSize*willy.livesCounter);
for (let counter: i32 =0; counter<willy.lives; counter++){
g.setColor(Color.cyan);
g.drawImage(willy.livesImage[willy.livesCounter], tempX, tempY, systemInfo.blockSize*2, systemInfo.blockSize*2);
tempX+=systemInfo.blockSize*2;
}
if(cheats.cheatsOn==true){
tempX=(willy.lives*(systemInfo.blockSize*2))+1;
g.drawImage(cheats.cheatingFoot, tempX, tempY, systemInfo.blockSize*2, systemInfo.blockSize*2);
}
return g;

  }
  drawOxygenBar(g: Graphics, level: Level): Graphics {

let tempY: i32 = systemInfo.blockSize*17;
let tempX: i32 = systemInfo.blockSize*10;
tempX=systemInfo.blockSize*4;
tempY=(systemInfo.blockSize*17)+(systemInfo.cellSize*2);
g.setColor(Color.white);
g.fillRect(tempX, tempY, ((level.oxygen)*(systemInfo.blockSize/8)), (systemInfo.blockSize/2));
g=this.banner.setBanner(0, systemInfo.blockSize*17, "AIR", g);
return g;

  }
  drawLevelTitle(g: Graphics, level: Level): Graphics {

let tempX: i32 = (32-level.levelTitle.length)/2;
tempX*=systemInfo.blockSize;
let tempY: i32 = (systemInfo.blockSize*16);
g.setColor(Color.black);
g=this.banner.setBanner(tempX, tempY, level.levelTitle, g);
return g;

  }
  screenBlank(g: Graphics, colour: Color): Graphics {

if(colour==null){colour=Color.black;}
g.setColor(colour);
g.fillRect(0, 0, (systemInfo.blockSize*32), (systemInfo.blockSize*16));
return g;

  }
  drawPianoPlayer(g: Graphics, index: i32): Graphics {

let cyanHand: Array<i32> = [17,21,23,8,27,8,25,8,17,21,23,23,9,27,9,25,9,16,19,24,9,27,9,25,9,16,19,24,8,27,8,25,8,17,21,23,25,12,28,12,27,12,17,21,23,25,14,29,14,27,1,19,21,24,14,24,14,22,23,8,27,8,25,21,19,24,23,8,1,17,8];
let redHand: Array<i32> = [0,0,0,12,28,12,27,12,0,0,0,21,12,28,12,27,12,0,0,0,12,29,12,27,12,0,0,0,12,29,12,27,12,17,0,0,0,17,29,17,28,17,0,0,0,0,17,0,17,29,0,0,0,0,24,0,24,0,0,27,0,27,0,0,0,0,0,17,17,0,17];
if(cyanHand[index]>0){
g.setColor(Color.cyan);
g.fillRect( (systemInfo.blockSize*cyanHand[index]), (systemInfo.blockSize*15), (systemInfo.blockSize-systemInfo.cellSize), systemInfo.blockSize);
}
if(redHand[index]>0){
g.setColor(Color.red);
g.fillRect( (systemInfo.blockSize*redHand[index]), (systemInfo.blockSize*15), (systemInfo.blockSize-systemInfo.cellSize), systemInfo.blockSize);
}
return g;

  }
  drawActor(g: Graphics, actor: Actor): Graphics {

g.drawImage(actor.currantImage, actor.posXY[0], actor.posXY[1], (systemInfo.blockSize*2), (systemInfo.blockSize*2));
return g;

  }
  drawGameOverScreen(g: Graphics, python: Array<Image | null>, tposY: i32, currentColour: Color): Graphics {

g.setColor(currentColour);
g.fillRect(0, 0, systemInfo.ScreenWidth, (systemInfo.blockSize*16));
let posX: i32 = (systemInfo.blockSize*15);
let posY: i32 = (systemInfo.blockSize*12);
g.drawImage(python[2], posX, posY, systemInfo.blockSize*2, systemInfo.blockSize*2);
posY=(systemInfo.blockSize*14);
g.drawImage(python[3], posX, posY, systemInfo.blockSize*2, systemInfo.blockSize*2);
posY=tposY;
g.drawImage(python[1], posX, posY, systemInfo.blockSize*2, systemInfo.blockSize*2);
do{
posY-=systemInfo.blockSize*2;
g.drawImage(python[0], posX, posY, systemInfo.blockSize*2, systemInfo.blockSize*2);
}while(posY>-(systemInfo.blockSize*2));
return g;

  }
  drawTitleScreen(g: Graphics, textToShow: string): Graphics {

g=this.drawScreenBase(g);
g.setColor(Color.black);
g.fillRect(0,0,(systemInfo.blockSize*32),(systemInfo.blockSize*8));
g.setColor(Color.red);
g.fillRect(0,(systemInfo.blockSize*8), (systemInfo.blockSize*32),(systemInfo.blockSize*8));
let tempY: i32 = systemInfo.blockSize*18;
g.setColor(Color.yellow);
g=this.banner.setBanner(0, tempY, textToShow, g);
return g;

  }
  drawPlay(g: Graphics, level: Level, stage: Stage, props: Props, willy: Willy, baddies: Baddies, propsControl: PropsControl, specialControl: SpecialControl, special: Special, cheats: Cheats): Graphics {

g = this.screenBlank(g, stage.backgroundColour);
g = this.drawStage(g, stage, props);
g = this.drawActor(g, willy);
for (let counter: i32 =0; counter<baddies.baddieCount; counter++){
g=this.drawActor(g, baddies.Baddies[counter]);
}
g=this.drawScreenBase(g);
g = this.drawLevelTitle(g, level);
g = this.drawOxygenBar(g, level);
g = this.drawScore(g, level);
g = this.drawLives(g, willy, level, cheats);
if(level.currentLevel==20){
if(level.gameWon==true){g.drawImage(special.swordFishImage, (systemInfo.blockSize*19), (systemInfo.blockSize*5), systemInfo.blockSize*2, systemInfo.blockSize*2);}
g.drawImageAt(special.titletopImage, 0, 0);
}
return g;

  }
  drawFlash(g: Graphics, level: Level, stage: Stage, props: Props, willy: Willy, baddies: Baddies, c3: i32, special: Special): Graphics {

let tempXY: Array<i32> = [19, 5];
stage.setMap(tempXY, 79);
g = this.screenBlank(g, stage.backgroundColour);
g = this.drawStage(g, stage, props);
g.drawImage(willy.actorFlash[c3][willy.direction][willy.posCounter], willy.posXY[0], willy.posXY[1], (systemInfo.blockSize*2), (systemInfo.blockSize*2));
for (let counter: i32 =0; counter<baddies.baddieCount; counter++){
if(baddies.Baddies[counter].posCounter<4){
g.drawImage(baddies.Baddies[counter].actorFlash[c3][baddies.Baddies[counter].direction][baddies.Baddies[counter].posCounter], baddies.Baddies[counter].posXY[0], baddies.Baddies[counter].posXY[1], (systemInfo.blockSize*2), (systemInfo.blockSize*2));
}
}
if(level.currentLevel==20){
g.drawImageAt(special.titletopFlash[c3], 0, 0);
if(level.gameWon==true){g.drawImage(special.swordfishFlash[c3], (systemInfo.blockSize*19), (systemInfo.blockSize*5), systemInfo.blockSize*2, systemInfo.blockSize*2);}
else{g.drawImage(props.door[0], (systemInfo.blockSize*19), (systemInfo.blockSize*5), systemInfo.blockSize*2, systemInfo.blockSize*2);}
}
return g;

  }
  drawStage(g: Graphics, stage: Stage, props: Props): Graphics {

let posX: i32 = 0;
let posY: i32 = 0;
for (let outerCounter: i32 =0; outerCounter<16; outerCounter++){
posY=outerCounter*systemInfo.blockSize;
for (let innerCounter: i32 =0; innerCounter<32; innerCounter++){
posX=innerCounter*systemInfo.blockSize;
let index: i32 = innerCounter+(outerCounter*32);
switch(stage.levelInfo.charCodeAt(index)){
case 79 : break;
case 111 : g.setColor(stage.backgroundColour); g.fillRect(posX, posY, systemInfo.blockSize, systemInfo.blockSize); break;
case 87 : g.drawImage(stage.wall, posX, posY, systemInfo.blockSize, systemInfo.blockSize); break;
case 70 : g.drawImage(stage.floor, posX, posY, systemInfo.blockSize, systemInfo.blockSize); break;
case 67 : g.drawImage(stage.conveyer, posX, posY, systemInfo.blockSize, systemInfo.blockSize); break;
case 83 : g.drawImage(stage.spare[0], posX, posY, systemInfo.blockSize, systemInfo.blockSize); break;
case 115 : g.drawImage(stage.spare[1], posX, posY, systemInfo.blockSize, systemInfo.blockSize); break;
case 78 : g.drawImage(props.baddie[0], posX, posY, systemInfo.blockSize, systemInfo.blockSize); break;
case 110 : g.drawImage(props.baddie[1], posX, posY, systemInfo.blockSize, systemInfo.blockSize); break;
case 120 : g.drawImage(props.button[0], posX, posY, systemInfo.blockSize, systemInfo.blockSize); break;
case 88 : g.drawImage(props.button[1], posX, posY, systemInfo.blockSize, systemInfo.blockSize); break;
case 75 : g.drawImage(props.setKey(), posX, posY, systemInfo.blockSize, systemInfo.blockSize); break;
case 68 : g.drawImage(props.setDoor(), posX, posY, systemInfo.blockSize*2, systemInfo.blockSize*2); break;
default : g.drawImage(stage.crumblingfloor, posX, stage.setYPos(index,posY), systemInfo.blockSize, systemInfo.blockSize);
}
}
}
return g;

  }
}

export class DataControl {
  gameInfo: systemInfo = new systemInfo();
  static paper: Color = Color.black;
  static ink: Color = Color.black;
  imageSize: i32 = 0;
  static colourLock: bool = false;
  constructor() {


this.imageSize=8;
DataControl.colourLock=false;

  }
  setColour(newColours: string): void {

if(DataControl.colourLock==false){
DataControl.ink = this.colourGrab(newColours.substring(2, 4));
DataControl.paper = this.colourGrab(newColours.substring(0, 2));
}

  }
  StringToImage(setPieceChar: string): Image | null {

let offscreenImage: Image | null = null;
let bufferStore: Graphics;
let iholder: Array<Array<i32>> = make2DIntArray(this.imageSize, this.imageSize);
let cholder: Array<Array<i32>> = make2DIntArray(this.imageSize, this.imageSize);
let valueHolder: i32 = 0;
let index: i32 = 0;
offscreenImage = createImage(this.imageSize,this.imageSize);
bufferStore = offscreenImage.getGraphics();
for (let outerCounter: i32 =0; outerCounter<this.imageSize; outerCounter++){
for (let innerCounter: i32 =0; innerCounter<this.imageSize; innerCounter++){
cholder[outerCounter][innerCounter]=setPieceChar.charCodeAt(innerCounter+(outerCounter*this.imageSize));
iholder[outerCounter][innerCounter]=charNumericValue(cholder[outerCounter][innerCounter]);
}
}
for (let outerCounter: i32 =0; outerCounter<this.imageSize; outerCounter++){
for (let innerCounter: i32 =0; innerCounter<this.imageSize; innerCounter++){
valueHolder=iholder[outerCounter][innerCounter];
if(valueHolder==0){bufferStore.setColor(DataControl.paper);}
if(valueHolder==1){bufferStore.setColor(DataControl.ink);}
bufferStore.drawRect(innerCounter, outerCounter, 1, 1);
}
}
return offscreenImage;

  }
  StringToImage180(setPieceChar: string): Image | null {

let offscreenImage: Image | null = null;
let bufferStore: Graphics;
let valueHolder: i32 = 0;
offscreenImage = createImage(this.imageSize,this.imageSize);
bufferStore = offscreenImage.getGraphics();
for (let outerCounter: i32 =0; outerCounter<this.imageSize; outerCounter++){
for (let innerCounter: i32 =0; innerCounter<this.imageSize; innerCounter++){
valueHolder = charNumericValue(setPieceChar.charCodeAt(((this.imageSize-1)-innerCounter)+(outerCounter*this.imageSize)));
if(valueHolder==0){bufferStore.setColor(DataControl.paper);}
if(valueHolder==1){bufferStore.setColor(DataControl.ink);}
bufferStore.drawRect(innerCounter, outerCounter, 1, 1);
}
}
return offscreenImage;

  }
  reverseString(tempString: string): string {

let tempString2: string = "";
for (let counter: i32 =0; counter<16; counter++){
for (let counter2: i32 =0; counter2<16; counter2++){
tempString2+=tempString.charAt( (15-counter2)+(counter*16) );
}
}
return tempString2;

  }
  setTrasparent(offscreenImage: Image | null, colour: Color): Image | null {

offscreenImage = filterTransparent(offscreenImage, colour);
return offscreenImage;

  }
  setMono(offscreenImage: Image | null, backColour: Color, foreColour: Color): Image | null {

offscreenImage = filterMono(offscreenImage, backColour, foreColour);
return offscreenImage;

  }
  replaceColour(offscreenImage: Image | null, oldColour: Color, newColour: Color): Image | null {

offscreenImage = filterReplaceColour(offscreenImage, oldColour, newColour);
return offscreenImage;

  }
  colourGrab(colourCode: string): Color {

let colour: Color = Color.black;
colourCode = colourCode.toLowerCase();
switch(colourCode.charCodeAt(0)){
case 119 : colour = Color.white; break;
case 121 : colour = Color.yellow; break;
case 99 : colour = Color.cyan; break;
case 103 : colour = Color.green; break;
case 109 : colour = Color.magenta; break;
case 114 : colour = Color.red; break;
case 110 : colour = Color.blue; break;
case 100 : colour = Color.darkGray; break;
default : colour = Color.black; break;
}
switch(colourCode.charCodeAt(1)){
case 108 : colour = colour.brighter(); break;
case 100 : colour = colour.darker(); break;
}
return colour;

  }
}

export class Cheats {
  cheatingFoot: Image | null = null;
  cheatsOn: bool = false;
  cheatCodeString: string = "";
  cheatLevel: i32 = 0;
  constructor(specialControl: SpecialControl) {

this.cheatsOn=false;
this.cheatCodeString="";
this.cheatLevel=0;
this.grabCheatingFoot(specialControl);

  }
  grabCheatingFoot(specialControl: SpecialControl): void {

this.cheatingFoot = specialControl.grabGameOver("gf", "BOCO");

  }
  checkCheatsOff(newChar: i32): void {

if(this.cheatsOn==false){
this.cheatCodeString+=String.fromCharCode(newChar);
this.cheatCodeString=this.cheatCodeString.toLowerCase();
switch(Level.gameDev.charCodeAt(0)){
case 66 : if(this.cheatCodeString.length>7){this.cheatCodeString=this.cheatCodeString.substring(2);}
if((this.cheatCodeString.toLowerCase() == "6031769".toLowerCase())){this.cheatsOn=true; this.cheatCodeString="------";}
break;
case 83 : if(this.cheatCodeString.length>10){this.cheatCodeString=this.cheatCodeString.substring(2);}
if((this.cheatCodeString.toLowerCase() == "typewriter".toLowerCase())){this.cheatsOn=true; this.cheatCodeString="------";} else
if((this.cheatCodeString.toLowerCase() == "writetyper".toLowerCase())){this.cheatsOn=true; this.cheatCodeString="------";}
break;
}
}else{
this.checkCheat(newChar, 45);
}

  }
  checkCheatsOn(newChar: i32): void {

if(this.cheatsOn==true){
this.checkCheat(newChar, newChar);
if(Level.gameDev=="Bug-Byte"){
if(this.cheatCodeString.charCodeAt(5)==54){this.cheatCodes(this.cheatCodeString);}
}else{
if(this.cheatCodeString.charCodeAt(5)==57){this.cheatCodes(this.cheatCodeString);}
}
}

  }
  checkCheat(oldChar: i32, newChar: i32): void {

let tempHolder: Array<i32> = strToCharArray(this.cheatCodeString);
if(Level.gameDev=="Bug-Byte"){
if((oldChar<=54)&&(oldChar>=48)){tempHolder[charNumericValue(oldChar)-1]=newChar;}
}else{
if((oldChar<=53)&&(oldChar>=48)){tempHolder[charNumericValue(oldChar)-1]=newChar;}
if(oldChar==57){tempHolder[5]=newChar;}
}
this.cheatCodeString = charArrayToString(tempHolder);

  }
  cheatCodes(userCode: string): void {

userCode = userCode.substring(0, 5);
if((userCode == "-----")){this.cheatLevel= 1;}else
if((userCode == "1----")){this.cheatLevel= 2;}else
if((userCode == "-2---")){this.cheatLevel= 3;}else
if((userCode == "12---")){this.cheatLevel= 4;}else
if((userCode == "--3--")){this.cheatLevel= 5;}else
if((userCode == "1-3--")){this.cheatLevel= 6;}else
if((userCode == "-23--")){this.cheatLevel= 7;}else
if((userCode == "123--")){this.cheatLevel= 8;}else
if((userCode == "---4-")){this.cheatLevel= 9;}else
if((userCode == "1--4-")){this.cheatLevel=10;}else
if((userCode == "-2-4-")){this.cheatLevel=11;}else
if((userCode == "12-4-")){this.cheatLevel=12;}else
if((userCode == "--34-")){this.cheatLevel=13;}else
if((userCode == "1-34-")){this.cheatLevel=14;}else
if((userCode == "-234-")){this.cheatLevel=15;}else
if((userCode == "1234-")){this.cheatLevel=16;}else
if((userCode == "----5")){this.cheatLevel=17;}else
if((userCode == "1---5")){this.cheatLevel=18;}else
if((userCode == "-2--5")){this.cheatLevel=19;}else
if((userCode == "12--5")){this.cheatLevel=20;}

  }
}

export class Level {
  gameInfo: systemInfo = new systemInfo();
  levelTitle: string = "";
  static gameDev: string = "";
  currentLevel: i32 = 0;
  oxygen: i32 = 0;
  score: i32 = 0;
  highscore: i32 = 0;
  gameWon: bool = false;
  levelComplete: bool = false;
  gamePaused: bool = false;
  musicOn: bool = false;
  constructor(levelControl: LevelControl, specialControl: SpecialControl) {

this.currentLevel = 1;
this.highscore = 0;
this.score = 0;
this.musicOn = true;
this.gamePaused = false;
this.initLevel(levelControl);

  }
  initLevel(levelControl: LevelControl): void {

this.oxygen = 220;
this.levelTitle = levelControl.grabInfo(116, this.currentLevel);
this.levelComplete=false;
this.gameWon=false;

  }
  nextLevel(): void {

this.currentLevel++;
if(this.currentLevel>20){this.currentLevel=1;}

  }
  oxygencountDown(): void {

this.oxygen-=(systemInfo.blockSize/8);
this.updateScore();

  }
  oxygenUpdate(timerCount: i32): i32 {

timerCount++;
if((timerCount/2)==(systemInfo.blockSize/systemInfo.cellSize)){
this.oxygen-=2;
timerCount=0;
}
return timerCount;

  }
  updateScore(): void {

this.score+=100;
if(this.score>=999999){this.score=0;}

  }
  updateHighScore(): void {

if(this.highscore<=this.score){this.highscore=this.score;}

  }
}

export class LevelControl extends DataControl {
  levelData: LevelData = new LevelData();
  constructor() {
    super();


  }
  grabStartPos(level: i32): string {

return this.levelData.startPos(level);

  }
  grabInfo(dataType: i32, level: i32): string {

let holder: string = "";
switch(dataType){
case 109 : holder=this.levelData.mapData(level); break; 
case 115 : holder=this.levelData.setPieceData(level); break;
case 112 : holder=this.levelData.propData(level); break; 
case 110 : holder=this.levelData.baddieData(level); break; 
case 116 : holder=this.levelData.levelTitle(level); break; 
case 120 : break; 
}
return holder;

  }
}

export class LevelData {
  gameInfo: systemInfo = new systemInfo();
  constructor() {


  }
  startPos(level: i32): string {

let tempString: string = "";
switch(level){
case 1 : tempString="012104R0"; break;
case 2 : tempString="012104R0"; break;
case 3 : tempString="012104R0"; break;
case 4 : tempString="230104L3"; break;
case 5 : tempString="004024R0"; break;
case 6 : tempString="124024L0"; break;
case 7 : tempString="012104R0"; break;
case 8 : tempString="012104R0"; break;
case 9 : tempString="004104R0"; break;
case 10 : tempString="004032R0"; break;
case 11 : tempString="020008R0"; break;
case 12 : tempString="012104R0"; break;
case 13 : tempString="228104R0"; break;
case 14 : tempString="228104R0"; break;
case 15 : tempString="012104R0"; break;
case 16 : tempString="012104R0"; break;
case 17 : tempString="010024L1"; break;
case 18 : tempString="234104L1"; break;
case 19 : tempString="110080L3"; break;
case 20 : tempString="212104L0"; break;
default : tempString="012104R0"; break;
}
return tempString;

  }
  levelTitle(level: i32): string {

let holder: string = "";
switch(level){
case 1 : holder="Central Cavern"; break;
case 2 : holder="The Cold Room"; break;
case 3 : holder="The Menagerie"; break;
case 4 : holder="Abandoned Uranium Workings"; break;
case 5 : holder="Eugene's Lair"; break;
case 6 : holder="Processing Plant"; break;
case 7 : holder="The Vat"; break;
case 8 : holder="Miner Willy meets the Kong Beast"; break;
case 9 : holder="Wacky Amoebatrons"; break;
case 10 : holder="The Endorian Forest"; break;
case 11 : holder="Attack of the Mutant Telephones"; break;
case 12 : holder="Return of the Alien Kong Beast"; break;
case 13 : holder="Ore Refinery"; break;
case 14 : holder="Skylab Landing Bay"; break;
case 15 : holder="The Bank"; break;
case 16 : holder="The Sixteenth Cavern"; break;
case 17 : holder="The Warehouse"; break;
case 18 : holder="Amoebatrons' Revenge"; break;
case 19 : holder="Solar Power Generator"; break;
case 20 : holder="The Final Barrier"; break;
}
return holder;

  }
  mapData(level: i32): string {

let holder: string = "";
switch(level){
case 1 : holder="WOOOOOOOOKONOOOONOOOOOOOOOOOOKOWWOOOOOOOOOOOOOOOKOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOnKOOnOOOWWFFFFFFFFFFFFF8888F8888FFFFFFFFWWOOOOOOOOOOOOOooooOooooOOOOOOOKWWFFFOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOWWWOnOOOOOOOOOWWFFFFOOOCCCCCCCCCCCCCCCCCCCCOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOFFWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOnOOOOOOOWWW88888FFFWWOOOOFFFFFFFFFFFFFFFOOOoooooODOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFW"; break;
case 2 : holder="WOOOOOOOOOOOOOOOOOOWWWWWWWWWWWWWWOOOOOOKOOOOOOOOOOOOOOOOKOOOOONWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOO888FOOOOOOWWOOOOOOOOOOOOOOOOOOOOoooOOOOOOOWWFFFFFFFFFFFFFFFFFFFOOOOOOOOWOOWWOOOOOOOOOOOOOOOOOOOOFFFFW88WOOWWF88888OOOOOOOOOOOOOOOOOOWKoWOOWWOoooooOOOOOOOOOOOOOOOOOOW88WOOWWOOKOOOOOFFFFFFFOOOOOOOOOW88WOOWWOOOOOOOOOOOOOOOOOO8888OOW88WOOWWOOCCCCOOOOOOOOOOOOooooOOW88WOOWWOOOOOOOOOOOOOFFFFOKOOOOOW88WOOWWOOOOOOO8888OOOOOOOOOOOOOOooODOWWOOOOOOOooooOOOOOOOOOOOOOOOOOOOWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFW"; break;
case 3 : holder="WOOOOOKOOONOOOOKOOSOOOOKOOONOOOWWOOOOOOOOOOOOOOOOONOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFFFF88888888888888888888888888WWOOOOooooooooooooooooKooooooooKWWFFFFFFOOOOOOOOOOOOOOOOOOOOFFFFWWSOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWSOOOOCCCCCCOOOOOOOOOOOOOOOOOOOWWSOOOOOOOOOOOOOOOOOOOOOOOFFFFFFWWNOOOOOOOOOOOOFFFFFOOOOOOOOOODOWWOOOOFFFFFFOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOFFFFFFFFFFWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFW"; break;
case 4 : holder="WKOOOOONOOOOOOWWWWWWWWWWWWWWWWWWWOOOOOOOOOOOKOOOOOOOOOOOOKOOODOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOFFFFFOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOFFFFWWFOOOOOFOOOOOOOOOFOOOOOOOOOOOOOWWOOOOOOOOOOOFFOOKOOOOFFFOOOOOOKWW888OOOOOOOOOOOOOOOOOOOOOOOOOOOWWoooOOOFFOOOOOOOOOOOOOOOOOFFFOOWWOOOOOOOOOOOOOOOOOFFFOOOOOOOOOOWWCCCOOOOOOOOOOOOOOOOOOOOOOOOOOFWWOOOOOOOOOOOFFFOOOOOOOFFFOOOOOOWWOOOOOFFOOOOOOOOOOOOOOONOOOOFFFWWOOOOOOOOOOOOOOOOOFFOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFW"; break;
case 5 : holder="WOOOOOOOOOOOOOOOOOONOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOnOOOOOOWWFFFFFFFFFFFFFOOOO8888FFFFFFFOOWWOOOOOOOOOKOOOOOOOooooOOOOOOOFFWWOOOOOOOOOOOOOOOOOOOOnOOOOOOOKOWWOOOOOOOOOOOOOOOOOCCCCCCCCCCOOOWWOOOFFFFFFFFFFOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWW88FFFFFFFFFFFOOOOFFFFFFFOOOOOFWWooOOOOKWKOOOOOOOOOOOOOOOOOOOOOWWFFOOOOOWOOOOOWDOWOOOOOOOOOOOOOWWOOOOnOOWOOOOOWOOWWWWWWWnnOOOOOWWFFFFFFFWWWWWWWWWWWWWWWWFFFFFFFW"; break;
case 6 : holder="WOOOOOOOOOOOOOOOOOOOOOOOOOOOODOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOONOOOOOOOOOWWOOOOOOOFFFOOOOFFOOOOFFFFFOOOOOWWOOFFOOOOOOOOOOKWKOOOOOOOOOOFFFWWOOOOOOOOOOOOOOOWOOOOOOOOOOOOOKWWOOOOOOOOOOOOOOOOOOOOOOFFFFFOOOWWFFOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWKOOOOOFFFFFFFFFWFFFFFFFFFOOOOOWWOOOOOOOOOOOOKOOWNOOOOOOOOOOOOOWWOOnOOOOOOOOOOOOWOOOOOOOOOOOFFFWWOOCCCCOOOOOOOOOOOOOOOFFOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFW"; break;
case 7 : holder="WOOOOOOOOOOOOOWWWWWWWWWWWWWWWWWWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOFFW888888888888KWWOOOOOOOOOOOOOOOOW8888888888888WWOOOOOOCCCCCOOFFFW8888888888N88WWFFFOOOOOOOOOOOOOW88K8888888888WWOOOOOOOOOOOOOOOOW888888888K888WWFOOOOOOOOOOOOOOOW88888N8888888WWOOOOOOOOOOOOOFFFW8888888888888WWFFFFFFFFFFFOOOOOW8K88888888N88WWOOOOOOOOOOOOOOOOW888888888888KWWOOOOOOOOOOOOOWWWW88888N8888888WWOOOOOOOOFFFOOWDOOoooooooooooooWWOOOOOOOOOOOOOWOOOOOOOOOOOOOOOOWWFFFFFFFFFFFFFWWWWWWWWWWWWWWWWWW"; break;
case 8 : holder="WONOOOXOOONOOOOOOWXOWOOOOOOOOOOWWOOOOOOOOOOOOOOOOWOOWOOOOOOOOOOWWOOOOOOOOOOOOKOssWOOOOOOOOOOOFFWWOOOOOOOOOOOOOOOOWOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOWOOOOOOOOOOOOOWWFFFOOOOOFFFFFFOOWFFOOOOOOOOOOOWWOOOOOOOOOOOOOKOOWOOOFFFFOOOOOFWWOFFFOOOOOOOOOOOOWOOOOOOOOOFOOOWWOKOOOOOFFFOOOOOOWOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOWFFFFFOOOOOOOOWWFOOOOOOOOOOFFFOOWOOOOOOOOOFFFFWWOOOOOOOOFFOOOOOOSOOOOOOOOOOOOOWWOOOFFOOOOOOOOOOOSOOOOFFFFFOOOOWWOOOOOOOOOOCCCWDOWFFOOOOOOOOOKOWWOOOOOOOOOOOOOWOOWOOOOOnOOOOOOOWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFW"; break;
case 9 : holder="WDOWOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOKOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFFFFOOFFFOOFFFFFFFFOOFFFOOFFOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOFFWWOOFFOOFFFOOCCCCCCCCOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOFFFOOFFOOWWFFOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOFFOOFFFOOFFFFFFFFOOFFFOOFFOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOFFWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFW"; break;
case 10 : holder="WOOOOOOOOOONOFFFWONONFFFFFFFFFFWWOOOOOOOOOOOOOKOWOOOONOOOOOOOOKWWFFFFFFOOOOOOOOOWOOOOKOOOOOFFFFWWOONOOOOOOOOOOOOWOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOWFFFFOOOOOOOOOOWWOOOOOOOF8888888WOOOOOOFFFFFFFFWWFFFFOOOOoooKoooWOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOWFFFFFFF888OOOOWWFFFFFOOOOOOOOOOWOKOOOOOoooOOOOWWNOOOOOOOFFFFFFFWOOOOOOOOOOOOFFWWFFFF88OOOOOOOOOWFFFFFFFOOOOOONWWOOOOooOOOOOOOOOWOOOOOON888OOOOWWOOOOOOOSSSSSSSSSSOOOOOOoooOOOOWWFFFOOOOOOOODOOOOOOOOOOOOOOOFFFWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS"; break;
case 11 : holder="WWWWWWWOOOOOOOOOOOOsOOOOKOOOOOOWWDOOOOOOOOOOOOOOOOONOOOOOOOOOOKWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFFFFOOOOOOOOOOOOOOOOOOOOOOOOOOWWKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOFFFFFFOOOOFFSSSSSSSFFOOOOOWWOOOOOOOOOOOOOOOOOOKOOOOsOOOOFFWWOOOOOOOOOOOOOOOOOOOOOOOsOOOOOOWWFFOOCCOOOOOOOOOOOOOOOOOsOOOOFFWWOOOOOOOOOOFFFFFFFFFOOOONOOOOOOWWOOOOOOOOOOOsOOOOOOsOOOOOOOOFOOWWOOOOO888FOOsOOOOOONOOOOOOOOOOOWWOOOOOoooOOONOOOOOOOOOOOOOOOFFFWWFFOOOOOOOOOOOOOOOOOOOOFFFOOOOKWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFW"; break;
case 12 : holder="WONOOOXOOONOOOOOOWXOOWOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOssOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOKOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFFFOOOOO88888WOOW888888FFKOOOOWWOKOOOOOOoooooWOOWooooooOOOOOOFWWOOOOOFFOOOOOOWOKWOOOOOOOOOOOOOWWOOFOOOOOOOOOOWOOWOOOOOOOFFFFFFWWOOOOOOOOOFFFFWOOWOOOOOOOOOOOOOWWOOOOOFOOOOOOOOOOWFFFOOOOOOOOOOWWOOOOOOOOOOOOOOOOSOOOOOOOFFOOOOWWFFFFFFOOOOOOOOOOSOOOOOnOOOOnOOWWOOOOOOOOOOFFFWDOWCCCCCCCCCCCKOWWOOOOOOOOOOOOOWOOWOOOOOOOOOOOOOWWFFFFFFFFFFFFFWWWWFFFFFFFFFFFFFW"; break;
case 13 : holder="WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWOOSOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOSOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOSOOOFFFFFFFFFFFFFFFFFFOKFFFFWWOOSOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOSOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOSOOOFFOKFFFFOOFFFFFOOFFFFOOFWWOOSOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOSOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOSOOOFFFFFOOFFFOOKFFFFFOKFFFFWWOOSOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOSOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOSOOOFFFOKFFFOOFFFFOOFFFFOOFFWWDOSOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOSOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFFCCCCCCCCCCCCCCCCCCCCCCCCCCFFW"; break;
case 14 : holder="WOOOOOOOOOOOOOODOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOKOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOFSOOOOOOOOOOOOOOWWOOFSOOOOOOFSOOOOOOFSOOOOOOFSOOWWOOOOOOFSOOOOOOOKOOOOOOFSOOKOOOWWOOKOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOFSOOOOOOFSOOOOOOFSOOOOOOFSWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFSOOOOOOFSOOOOCCCCCCOOOOFSOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOFSOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"; break;
case 15 : holder="WOOOOOWWWWWWWWWWWWWWWWWWWWWWWWWWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOSSWWOOOOOOOOOOOOOOOOOOOOOOOOKOOOSSWWDOOOOOOCCCCCCCCCCCCCCCCFFFFFSSWWOOOOOOOsOOOOOOOOOOOOOOOOOOOsSSWWFFFFFOONOOOOOOOOOOOOOOOOOOOsSSWWOOOOOOOOOOOKOOOOOOOOOOOFFOOsSSWWOOOOOO8OOOOFFOOOOOOOOOOOOOOsSSWWOOFFOOoOOOOOOOOOOFFOOOOOOOOsSSWWOOOOOOOOOOOOOOOOOOOOOOOOFFOsSSWWFFOOOOOOOOOFFOOOOOOOOOOOOOONSSWWOOOOOOOOOOOOOOOOOFFOOOOOOOOOSSWWOOOOFFFOOOOOOOOOOOOOOOFFOOOOSSWWOOOOOOOOOOOFFOOOOOOOOOOOOOOOSSWWOOOOOOOOOOOOOOOOOOOOOOOOOKOOSSWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFW"; break;
case 16 : holder="WKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFOOOOFOOOOWDOWOOOOOOOFFFOOOOOOWWOOOOOOOOOOWOOWWOOOOOOOOOOOOOOOWWOOOFOOOOOOWOKWWWOOOOOOOOFFFFFFWWOOOOOOOOOOWOOWWWWOOOOOOOOOOOOOWW88CCCCCCCCCCCCCCCCCCCCCCCCOOOOWWooOOOOOOOOOOOOOOKOOOOOOOOOOOOOWWOOOOOOOOOWWFFOOOOOOOOOOOOFOOOOWWFFFFFFFFFOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOFOOOOOFOOOOWWOOOOOOOOOOOOOOOOOOOOOONNNOOOOOWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFW"; break;
case 17 : holder="WOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWWWOOOOOOOOOOOOOOOOOOOOOOOOOOOODOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOnOOnOOOnOOnOOOOOnOnOOOOOOWWFF8888888OO8888888OO888K88OOFFWW88N888888OO8888888OO888888OO88WW888888888OO888K888OO88888NOO88WW88oo88888OO88CCCCCOO888888OO88WWK8OO88888OO8888888OO888888OO88WW88OO88888OO8888888K88N8888OO88WW88OO8888NOO88888888888888KOO88WW88OO88888OO888888888888888OO88WWooOOoooooOOoooooooooooooooOOooWWOOOOOOOOOOOOOOOOOOOOOOOOOOFFFFWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFW"; break;
case 18 : holder="WOOOOOOOOOOOOOOOOOOOOOOOOOOOWDOWWOOOOOOOOOOOOOOOKOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOFFOOFFFOOFFFFFFFFOOFFFOOFFFFWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFFOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOFFFFFFFFOOFFFOOFFOOWWOOFFOOFFFOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOFFWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOFFOOFFFOOFFFFFFFFOOFFFOOFFOOWWFFOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFW"; break;
case 19 : holder="WWWOOOOOOOOOOOOOOOOOOOONOOOOOOOWWDOOOOOOOOOOOOOOOOOOOOONOOOOOOKWWOOOOOOOOOOOOOOOOOOOOOONOOOOOOWWWOOOOOOOOOOOOOOOOOOOOOONOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOONOOOOOOOWWKOFFOOOOFFFFFFOOOOOOOONFFFFFFFWWOOOOOOOOOOOOOOOOOOOOOONOOOOOOOWWOOOOOOOOOOOOOOOOOOFFFONOOOOOOOWWFFOOOOOOOOOOFFFOOOOOOONFFFFFFFWWOOOOOOOOOOOOOOOOOOOOOONOOOOOOOWWOOOOOOOOOOOOOOOOOOFFOONOOOOOOOWWFFFFOOOOOOOOOOOOOOOOOONFFFFFFFWWOOOOOOCCCCOOOFFFFFOOOONOOOOOOKWWOOOOOOOOOOOOOOOOOOOOOONOOOOOOOWWWWOOOOOOOOOOOOOOOOOOOONOOOOOOOWWWWFFFFFFFFFFFFFFFFFFFFWFFFFFFFW"; break;
case 20 : holder="OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWWWWWWWWWWWWWOOOOOOOOOOOOOOOOOOWDOWOKOOOOOOOWOOOOOOOOOOOOOOOOOOWOOWOOOOOOOOKWWWWWWWWWWWWWWWWWWWWOOWOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOFFWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWCCCCCCCCCCCCCCCCCCCCCCOOO8OOOOWWOOOOOOOONKONOKOONOKONOOOOoOFOOWWFFOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOFFOOOOOOOOOOOOOOOOOOOOOOOOWWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFW"; break;
}
return holder;

  }
  setPieceData(level: i32): string {

let holder: string = "";
switch(level){
case 1 : holder="BAB0B0WAYDRDFAB0R0DAB0RDCAB0GDLFAB0R0FAB0R0"; break;
case 2 : holder="BANDNDWAYDRDFANLM0DANDMDCANDYDRFANLMDFANLMD"; break;
case 3 : holder="B0BOBOWBNDCOFBBOCODBBOCDCBBORDLFCBOMOFCBOMO"; break;
case 4 : holder="BOBOBOWANDCDFABOYODABOYDCABOMDRFABOYOFABOYO"; break;
case 5 : holder="BORDRDWAYDCDFARDCDDARDGDCCROYOLFARDCDFARDCD"; break;
case 6 : holder="BOBOBOWCYDRDFDBOGODABORDCABOCDLFCBOGOFDBOGO"; break;
case 7 : holder="BOBOBOWACLNDFABOYODCBORDCDBOGDLFABOYOFABOYO"; break;
case 8 : holder="BOBOBOWAROYOFABORDDCBORDCEBOGORWAROYOFABORD"; break;
case 9 : holder="BOBOBOWDRDYDFABOYDDCBORDCFBOGDRFABOYDFABOYD"; break;
case 10 : holder="BOBOBOWERDYDFEBOGODDBORDCFBOGDLFFBOCDFFBOGO"; break;
case 11 : holder="BOBOBOWFNDYDFABONODABONDCGBOGDLFGBOCLFCBORO"; break;
case 12 : holder="BOBOBOWACOGLFABOMODABOMDCEBOYORWACOGLDABOMD"; break;
case 13 : holder="BOBOBOWDYDRDFHBOCDDAB0RDCFBOGDRFIBOYDWAYDRD"; break;
case 14 : holder="BONDNDWGBOCOFJNOGODAB0RDCFNOMOLFKNDGDWGBOCO"; break;
case 15 : holder="BOBOBOWFNDYDFLBONODABONDCGBOCOLFMBOYDFCBORO"; break;
case 16 : holder="BOBOBOWHCOGOFABORODABORDCEBOYOLWACOGLDABOMD"; break;
case 17 : holder="BOBOBOWIRDYDFABOGDDCBOGOCAGDBORFAB0R0WAYDRD"; break;
case 18 : holder="BOBOBOWKRDYDFABORODAB0RDCAB0GDLFAB0R0WAYDRD"; break;
case 19 : holder="BOGDGDWAYDRDFAGDBODAB0RDCAGDYDLFAB0R0WAYDRD"; break;
case 20 : holder="BOBOBOWAYDGDFABORODAB0RDCAB0CDRFAB0R0WAYDRD"; break;
}
return holder;

  }
  propData(level: i32): string {

let holder: string = "";
switch(level){
case 1 : holder="05DAYDNDKAB0GDBBB0CDBAB0GLSBOYD"; break;
case 2 : holder="05DBR0M0KBNDGDBBNDCDBAB0GLSBOYD"; break;
case 3 : holder="05DCNDYDKABOGDBDBOMOBDBOMOSBOYD"; break;
case 4 : holder="05DDNDYDKABOGDBEBOCDBEBOCDSBOYD"; break;
case 5 : holder="05DERDWOKCRDGDBCRDMDBARDYDSBOYD"; break;
case 6 : holder="05DFNDYDKABOGDBFBOYDBLB0MOSBOYD"; break;
case 7 : holder="05DGNDMDKABOGDBGRDYDBGRDYDSBOYD"; break;
case 8 : holder="04DHNDYDKEBOGDBCBOCDBABOGDSBOYD"; break;
case 9 : holder="01DINDYDKABOGDBBBOCDBABOGLSBOYD"; break;
case 10 : holder="05DJMDYDKFBOGDBHBOGDBHBOGDSBOYD"; break;
case 11 : holder="05DKROYOKGBOGDBDBOYOBDBOROSBOYD"; break;
case 12 : holder="05DLYOMOKEBOGDBCBOCDBABOGDSBOYD"; break;
case 13 : holder="05DMNDWOKHBOGDBBB0CDBAB0GLSBOYD"; break;
case 14 : holder="04DNYDMDKINDGDBBB0CDBAB0GLSBOYD"; break;
case 15 : holder="03DOROYOKJBOGDBDBOYOBDBOYOSBOYD"; break;
case 16 : holder="04DPYOMOKKBOGDBIBCGDBIBCGDSBOYD"; break;
case 17 : holder="05DQNOGOKAGDGDBJNDGDBABOYDSBOYD"; break;
case 18 : holder="01DRNDYDKABOGDBBB0CDBAB0GLSBOYD"; break;
case 19 : holder="03DSYONOKAGDGDBKYOYOBKYOYOSBOYD"; break;
case 20 : holder="05DTMDYDKABOGDBDBOGOBDBOGOSBOYD"; break;
}
return holder;

  }
  baddieData(level: i32): string {

let holder: string = "";
switch(level){
case 1 : holder="ABOYO060056122056064056R2"; break;
case 2 : holder="BBOYD004024147024142024L2BBOCD092104235104232104L2"; break;
case 3 : holder="CBOMD004024130024126024L2CBORD142024235024142024R2CBOGD004104155104155104L2"; break;
case 4 : holder="DBOGO046104123104054104R2DBORO005104082104005104R2"; break;
case 5 : holder="EBOYD004024099024099024L2EBODD028056099056028056R2FBOWD120000120088120000R1"; break;
case 6 : holder="GBOYO039064106064046064R2GBOMO103064170064108064R2GBOCO053104162104066104R2GBOYD189104234104200104R2"; break;
case 7 : holder="HBOCL120008234008120008R3HBOMO013064082064080064L3HBOYD133104234104136104R3"; break;
case 8 : holder="IBOGO120000120000120000R0JBOGO120256120256120256R2KBOMO084088122088088088R1KBOGO004104074104072104L2KBOCD140056170056144056R2"; break;
case 9 : holder="LBOMO040000040104040008R1LBOGD080000080104080008R2LBOCD160000160104160008R1LBORO200000200104200008R2MBOGO096024144024096024R2MBOCD096080144080128080R1"; break;
case 10 : holder="NBOCD132040173040160040L2NBOYO068056115056068056R2NBORO060080115080092080R1NBOMO028104211104064104R2"; break;
case 11 : holder="OBOYO116024195024120024R2OBOGO108056147056114056R1OBORO036104155104124104L2PBOGD024032024104024036R1PBOMO096008096056096017R2PBOYD168048168104168052R1PBORO208008208104208050L3"; break;
case 12 : holder="IBOGO120000120000120000R0JBOGO120256120256120256R1KBOYO084088122088088088R1KBOGO004104074104072104L2KBOCD196048226048196048R2"; break;
case 13 : holder="QBOMO052008232008056008R3QBOGO052032232032126032R1QBOYO052056232056162056L2QBORO052080232080142080R1RBOWO040008040104040013R2"; break;
case 14 : holder="SBOWD008000008072008004R3SBOCD088000088032088001R1SBOYD168000168056168005R2TBOWD256256256256256256R0TBOCD256256256256256256R0TBOYD256256256256256256R05BOWD256256256256256256R05BOCD256256256256256256R05BOYD256256256256256256R0"; break;
case 15 : holder="UBOYD072028072104072042R2UBOWD120028120104120064R1UBOGO168028168104168076L2VBOCO136104152104138104R2"; break;
case 16 : holder="WBOCD200040232040208040R1WBOMO140056184056140056R2WBOYD008080056080008080R2WBOGO008104144104072104R2"; break;
case 17 : holder="YBOMO038104066104040104R1YBOCD094104202104096104R3XBOND024064024099024067R1XBOYD080005080096080063R3XBOWO152000152062152050R1XBOMO216005216091216005R3"; break;
case 18 : holder="MBOGO094024146024096024R1MBOMO094048136048128048R2MBOCD094080136080128080R1MBOYD094104146104130104R2ZBOMO040005040101040011R2ZBOGD080005080101080011R1ZBOCD160005160101160012R3ZBOYD200005200101200009R1"; break;
case 19 : holder="1BOYD184024232024192024R21BOND176048232048225048R21BORD184072232072234072R11BOYD106104232104129104R20BOYD040004040100040066R30BORD088048088100088054R30BOND128004128080128080R1"; break;
case 20 : holder="2BOYO054104180104054104R2RBOWD192040192104192040R1"; break;
}
return holder;

  }
}

export class StageControl extends DataControl {
  stageData: StageData = new StageData();
  constructor() {
    super();


  }
  grabSetPiece(setPiece: string, setPieceColour: string): Image | null {

let tempImage: Image | null = null;
let backgroundString: string = " ";
setPiece=setPiece.toLowerCase();
setPieceColour=setPieceColour.toLowerCase();
switch(setPiece.charCodeAt(0)){
case 102 : backgroundString=this.stageData.floorData(setPiece.charCodeAt(1)); break; 
case 119 : backgroundString=this.stageData.wallData(setPiece.charCodeAt(1)); break; 
case 100 : backgroundString=this.stageData.crumblingfloorData(setPiece.charCodeAt(1)); break; 
default : backgroundString=this.stageData.backgroundData(setPiece.charCodeAt(1)); break; 
}
this.setColour(setPieceColour.substring(0, 4));
tempImage = this.StringToImage(backgroundString);
return tempImage;

  }
  grabConveyer(setPiece: string, setPieceColour: string): Array<Image | null> {

let conveyerString: Array<string> = makeStringArray(4);
let tempImage: Array<Image | null> = makeImageArray(4);
setPiece=setPiece.toLowerCase();
setPieceColour=setPieceColour.toLowerCase();
conveyerString = this.stageData.conveyerData(setPiece.charCodeAt(1));
this.setColour(setPieceColour.substring(0, 4));
for (let counter: i32 =0; counter<4; counter++){
tempImage[counter] = this.StringToImage(conveyerString[counter]);
}
tempImage[3]=tempImage[1];
return tempImage;

  }
  grabConveyerFrame(setPiece: string, setPieceColour: string, frameNo: i32): Image | null {

let conveyerString: Array<string> = makeStringArray(4);
let tempImage: Image | null = null;
setPiece=setPiece.toLowerCase();
setPieceColour=setPieceColour.toLowerCase();
conveyerString = this.stageData.conveyerData(setPiece.charCodeAt(1));
this.setColour(setPieceColour.substring(0, 4));
tempImage=this.StringToImage(conveyerString[frameNo]);
return tempImage;

  }
}

export class StageData {
  gameInfo: systemInfo = new systemInfo();
  constructor() {


  }
  backgroundData(backgroundType: i32): string {

let setHolder: string = "";
switch(backgroundType){
default : setHolder = "1111111111111111111111111111111111111111111111111111111111111111"; break;
}
return setHolder;

  }
  wallData(wallType: i32): string {

let setHolder: string = "";
switch(wallType){
case 97 : setHolder = "1101110100000000011101110000000011011101000000000111011100000000"; break; 
case 98 : setHolder = "1000000111000011101001011001100110011001101001011100001110000001"; break;
case 99 : setHolder = "0000000001100110000000001001100100000000011001100000000010011001"; break; 
case 100 : setHolder = "0101101001011010010110100101101001011010010110100101101001011010"; break; 
case 101 : setHolder = "0100101001001010010010100101001001010100010010100010101000101010"; break; 
case 102 : setHolder = "1010101001010101101010100101010110101010010101011010101001010101"; break; 
case 103 : setHolder = "1111111001111101001110110001011100011111001001110100001110000001"; break; 
case 104 : setHolder = "1011011000000110101100001011011000000000101101111000011100110000"; break; 
case 105 : setHolder = "1111111110011001101110111111111111111111100110011011101111111111"; break; 
case 106 : setHolder = "1111111110011001101110111111111111111111100110011011101111111111"; break; 
default : setHolder = "1111111110000001100000011111111111111111100000011000000111111111"; break;
}
return setHolder;

  }
  crumblingfloorData(crumblingFloorType: i32): string {

let setHolder: string = "";
switch(crumblingFloorType){
case 97 : setHolder = "1111111111011011101001010010010001010010001000000000100000000000"; break;
case 98 : setHolder = "1111111111111111011001101001100101000010000110001110101000000000"; break;
case 99 : setHolder = "1111111110101010010101011010101001010101101010100101010110101010"; break;
case 100 : setHolder = "1111110011111111100001110000110000001000000010000000100000000000"; break;
default : setHolder = "1111111111011011101001010010010001010010001000000000100000000000"; break;
}
return setHolder;

  }
  floorData(floorType: i32): string {

let setHolder: string = "";
switch(floorType){
case 97 : setHolder = "1111111111111111110110110110111011000101010000000000000000000000"; break; 
case 98 : setHolder = "1111111111111111011001101001100101100110100110011111111100000000"; break; 
case 99 : setHolder = "0001000000010000000100000001000000010000000100000001000000010000"; break; 
case 100 : setHolder = "1111111111111111100110011001100111111111100110010110011000000000"; break; 
case 101 : setHolder = "0111110011111111111011110001111000001100000010000000100000001000"; break; 
case 102 : setHolder = "1111111111111111110010100110010110010010001010001000001000000000"; break; 
case 103 : setHolder = "1111111111111111111111111111111110101010000000000000000000000000"; break; 
case 104 : setHolder = "1111111111111111000100010010001001000100100010001111111111111111"; break; 
case 105 : setHolder = "1111111110000001100000011000000110000001100000011000000110000001"; break; 
case 106 : setHolder = "1111111111111111011000100110010001111000011100000110000001100000"; break; 
case 107 : setHolder = "1111111111111111010001100010011000011110000011100000011000000110"; break; 
case 108 : setHolder = "1111111111111111110111010111011110101010010101010010001000000000"; break; 
case 109 : setHolder = "1111111111111111000110000001100000011000000110000001100000011000"; break; 
default : setHolder = "1111111110000001100000011000000110000001100000011000000110000001"; break;
}
return setHolder;

  }
  conveyerData(conveyerType: i32): Array<string> {

let setHolder: Array<string> = makeStringArray(4);
switch(conveyerType){
case 97 : setHolder[0] = "1100001101100110001111000110011000000000100110011111111100000000";
setHolder[1] = "1111000001100110111100000110011000000000100110011111111100000000";
setHolder[2] = "0011110001100110110000110110011000000000100110011111111100000000";
setHolder[3] = "1111000001100110111100000110011000000000100110011111111100000000";
break;
case 98 : setHolder[0] = "0000111110101010000011110110011001100110000000000000000000000000";
setHolder[1] = "1100001110101010001111000110011001100110000000000000000000000000";
setHolder[2] = "1111000010101010111100000110011001100110000000000000000000000000";
setHolder[3] = "0011110010101010110000110110011001100110000000000000000000000000";
break;
case 99 : setHolder[0] = "1111001101100110001111110110011000000000000000000000000000000000";
setHolder[1] = "1111110001100110111111000110011000000000000000000000000000000000";
setHolder[2] = "0011111101100110111100110110011000000000000000000000000000000000";
setHolder[3] = "1100111101100110110011110110011000000000000000000000000000000000";
break;
case 100 : setHolder[0] = "1101001101100110001111010000000000000000000000000000000000000000";
setHolder[1] = "0111101000110011011110100000000000000000000000000000000000000000";
setHolder[2] = "0011110101100110110100110000000000000000000000000000000000000000";
setHolder[3] = "0100111101100110010011110000000000000000000000000000000000000000";
break;
case 101 : setHolder[0] = "1111000001100110111100001010101000000000000000000000000000000000";
setHolder[1] = "0011110001100110110000111010101000000000000000000000000000000000";
setHolder[2] = "0000111101100110000011111010101000000000000000000000000000000000";
setHolder[3] = "1100001101100110001111001010101000000000000000000000000000000000";
break;
case 102 : setHolder[0] = "1100001101100110001111000110011000000000000000000000000000000000";
setHolder[1] = "1111000001100110111100000110011000000000000000000000000000000000";
setHolder[2] = "0011110001100110110000110110011000000000000000000000000000000000";
setHolder[3] = "1111000001100110111100000110011000000000000000000000000000000000";
break;
case 103 : setHolder[3] = "1111111001100110111111100000000000000000000000000000000000000000";
setHolder[2] = "1111101101100110101111110000000000000000000000000000000000000000";
setHolder[1] = "1110111101100110111011110000000000000000000000000000000000000000";
setHolder[0] = "1011111101100110111110110000000000000000000000000000000000000000";
break;
case 104 : setHolder[0] = "0000111101100110000011111010101000000000000000000000000000000000";
setHolder[1] = "1100001101100110001111001010101000000000000000000000000000000000";
setHolder[2] = "1111000001100110111100001010101000000000000000000000000000000000";
setHolder[3] = "0011110001100110110000111010101000000000000000000000000000000000";
break;
case 105 : setHolder[0] = "1100001101100110001111000110011000000000000000000000000000000000";
setHolder[1] = "1111000001100110111100000110011000000000000000000000000000000000";
setHolder[2] = "0011110001100110110000110110011000000000000000000000000000000000";
setHolder[3] = "1111000001100110111100000110011000000000000000000000000000000000";
break;
default : setHolder[0] = "1100001101100110001111000110011000000000100110011111111100000000";
setHolder[1] = "1111000001100110111100000110011000000000100110011111111100000000";
setHolder[2] = "0011110001100110110000110110011000000000100110011111111100000000";
setHolder[3] = "1111000001100110111100000110011000000000100110011111111100000000";
break;
}
return setHolder;

  }
}

export class Props {
  gameInfo: systemInfo = new systemInfo();
  propsInfo: string = "";
  levelInfo: string = "";
  door: Array<Image | null> = makeImageArray(2);
  keys: Array<Image | null> = makeImageArray(5);
  baddie: Array<Image | null> = makeImageArray(2);
  button: Array<Image | null> = makeImageArray(2);
  keysLeft: i32 = 0;
  buttonsLeft: i32 = 0;
  keysColourCounter: i32 = 0;
  doorColourCounter: i32 = 0;
  constructor(level: Level, levelControl: LevelControl, propsControl: PropsControl) {

this.initProps(level, levelControl, propsControl);

  }
  initProps(level: Level, levelControl: LevelControl, propsControl: PropsControl): void {

this.variableInit();
this.levelDataSetup(level, levelControl, propsControl);

  }
  variableInit(): void {

this.keysColourCounter=0;
this.doorColourCounter=0;
this.keysLeft=5;
this.buttonsLeft=2;

  }
  flashDataSetup(propsControl: PropsControl, paper: Color, ink: Color, currentLevel: i32): void {

DataControl.colourLock=true;
DataControl.paper=paper;
DataControl.ink=ink;
this.baddie[0]=propsControl.grabProp(this.propsInfo.substring(14, 16), this.propsInfo.substring(16, 20));
this.baddie[1]=propsControl.grabProp(this.propsInfo.substring(20, 22), this.propsInfo.substring(22, 26));
this.keys[0]=propsControl.grabProp(this.propsInfo.substring(8, 10), this.propsInfo.substring(4, 8));
for (let counter: i32 =1; counter<5; counter++){this.keys[counter]=this.keys[0];}
this.door[0]=propsControl.grabProp(this.propsInfo.substring(2, 4), this.propsInfo.substring(4, 8));
this.door[1]=this.door[0];
if((currentLevel==8)||(currentLevel==12)){
this.button[0]=propsControl.setMono(this.button[0], Color.black, DataControl.ink);
this.button[1]=propsControl.setMono(this.button[1], Color.black, DataControl.ink);
}
DataControl.colourLock=false;

  }
  levelDataSetup(level: Level, levelControl: LevelControl, propsControl: PropsControl): void {

this.propsInfo = levelControl.grabInfo(112, level.currentLevel);
this.levelInfo = levelControl.grabInfo(109, level.currentLevel);
if((Level.gameDev=="Software Projects")&&(level.currentLevel==6)){this.propsInfo=strReplaceChar(this.propsInfo, 65, 68);}
if((Level.gameDev=="Bug-Byte")&&(level.currentLevel==6)){this.propsInfo=strReplaceChar(this.propsInfo, 76, 65);}
this.keysLeft = I32.parseInt(this.propsInfo.substring(0, 2));
this.door[0] = propsControl.grabProp(this.propsInfo.substring(2, 4), this.propsInfo.substring(4, 8));
let doorMaster: string = this.reverseColours(this.propsInfo.substring(2, 8));
this.door[1] = propsControl.grabProp(doorMaster.substring(0, 2), doorMaster.substring(2, 6));
let keyMaster: string = this.changeColour(this.propsInfo.substring(8, 14));
for (let counter: i32 =0; counter<4; counter++){
this.keys[counter]=propsControl.grabProp(keyMaster.substring(0, 2), keyMaster.substring(2, 6));
keyMaster=this.changeColour(keyMaster);
}
this.baddie[0] = propsControl.grabProp(this.propsInfo.substring(14, 16), this.propsInfo.substring(16, 20));
this.baddie[1] = propsControl.grabProp(this.propsInfo.substring(20, 22), this.propsInfo.substring(22, 26));
this.button = propsControl.grabSwitch(this.propsInfo.substring(27, 31));

  }
  reverseColours(stringSet: string): string {

let temp: Array<i32> = strToCharArray(stringSet.toLowerCase());
let holder: i32 = temp[2];
temp[2]= temp[4];
temp[4]= holder;
return charArrayToString(temp);

  }
  changeColour(stringSet: string): string {

stringSet=stringSet.toLowerCase();
let temp: Array<i32> = strToCharArray(stringSet);
switch(temp[4]){
case 109 : temp[4]=121; break;
case 121 : temp[4]=99; break;
case 99 : temp[4]=103; break;
case 103 : temp[4]=109; break;
}
let returnString: string = charArrayToString(temp);
return returnString;

  }
  setKey(): Image | null {

if(this.keysColourCounter==3){this.keysColourCounter=-1;}
this.keysColourCounter++;
if(this.keysLeft==4){if(this.keysColourCounter>=3){this.keysColourCounter-=3;}}
return this.keys[this.keysColourCounter];

  }
  setDoor(): Image | null {

if(this.keysLeft<=0){
if(this.doorColourCounter==1){
this.doorColourCounter=0;
}else{
this.doorColourCounter=1;
}
}
return this.door[this.doorColourCounter];

  }
}

export class PropsControl extends DataControl {
  propsData: PropsData = new PropsData();
  constructor() {
    super();


  }
  grabSwitch(setPieceColour: string): Array<Image | null> {

let backgroundString: Array<string> = makeStringArray(2);
let tempImage: Array<Image | null> = makeImageArray(2);
setPieceColour=setPieceColour.toLowerCase();
backgroundString=this.propsData.switchData();
this.setColour(setPieceColour.substring(0, 4));
tempImage[0] = this.StringToImage(backgroundString[0]);
tempImage[1] = this.StringToImage(backgroundString[1]);
return tempImage;

  }
  grabProp(setPiece: string, setPieceColour: string): Image | null {

let backgroundString: string = " ";
let tempImage: Image | null = null;
setPiece=setPiece.toLowerCase();
setPieceColour=setPieceColour.toLowerCase();
switch(setPiece.charCodeAt(0)){
case 100 : backgroundString=this.propsData.doorData(setPiece.charCodeAt(1)); this.imageSize=16; break;
case 107 : backgroundString=this.propsData.keyData(setPiece.charCodeAt(1)); this.imageSize=8; break;
case 98 : backgroundString=this.propsData.nastiesData(setPiece.charCodeAt(1)); this.imageSize=8; break;
}
this.setColour(setPieceColour.substring(0, 4));
tempImage = this.StringToImage(backgroundString);
return tempImage;

  }
}

export class PropsData {
  constructor() {


  }
  switchData(): Array<string> {

let holder: Array<string> = makeStringArray(2);
holder[0] = "1111111110000001100000010100001000111100000010000000011000000110";
holder[1] = "1111111110000001100000010100001000111100000100000110000001100000";
return holder;

  }
  nastiesData(propType: i32): string {

let holder: string = "";
switch(propType){
case 97 : holder="0100010000101000100101000101000100110101110101100101100000010000"; break;
case 98 : holder="1111111111111110011111100111110001001100010011000000100000001000"; break;
case 99 : holder="0111111000111100000111000001100000011000000010000000100000001000"; break;
case 100 : holder="0001000011010110001110001101011000111000010001001100011000101000"; break;
case 101 : holder="0001000000010000000100000101010000111000110101100011100001010100"; break;
case 102 : holder="0011110000011000101111011110011111100111101111010001100000111100"; break;
case 103 : holder="1010010101000010001111001101101100111100011111101010010100100100"; break;
case 104 : holder="0100100010110010010111010001001001110000101011101010100101000111"; break;
case 105 : holder="0100010001000100010001000100010001100110111011101110111011111111"; break;
case 106 : holder="1011110100101000000000011001101001011001100000100001000100101000"; break;
case 107 : holder="1111111111111111111111111111111111111111111111111111111111111111"; break;
case 108 : holder="0011110001111110110010011101101111001001111111111010010110100101"; break;
}
return holder;

  }
  keyData(propType: i32): string {

let holder: string = "";
switch(propType){
case 97 : holder="0011000001001000100010001001000001101000000001000000101000000100"; break;
case 98 : holder="0101000010101000010101001010100001010100001011000000001000000001"; break;
case 99 : holder="0001111100100011010001111111111110001111100011101000110011111000"; break;
case 100 : holder="0010000001010000001001110001100000100100010010101010010001000000"; break;
case 101 : holder="1000000011000000111011000111001000101000010101001000101010000111"; break;
case 102 : holder="0000100000001000001111100101111101011111010011110110000100111110"; break;
case 103 : holder="0011110001011010100101011101010111010101110101010101101000111100"; break;
case 104 : holder="0001100001101110010000101101101111001001011000100111111000011000"; break;
case 105 : holder="1010101010101010111111101111111011111110111111101010101010101010"; break;
case 106 : holder="0111110000111000011001001101111010001110110111101000001001111100"; break;
case 107 : holder="0000111100001001001111010010011111110100100111001001000011110000"; break;
}
return holder;

  }
  doorData(doorType: i32): string {

let holder: string = "";
switch(doorType){
case 97 : holder="0000000000000000011011011011011001001001001001000000000000000000011011011011011001001001001001000000000000000000011011011011011001001001001001000000000000000000011011011011011001001001001001000000000000000000011011011011011001001001001001000000000000000000"; break;
case 98 : holder="1111111111111111100100100100100110010010010010011001001001001001100100100100100110010010010010011001001001001001100100100100100110010010010010011001001001001001100100100100100110010010010010011001001001001001100100100100100110010010010010011111111111111111"; break;
case 99 : holder="1111111111111111010001000100010010011001100110010010001000100010001000100010001010011001100110010100010001000100010001000100010010011001100110010010001000100010001000100010001010011001100110010100010001000100010001000100010010011001100110011111111111111111"; break;
case 100 : holder="0010001000100010000100010001000110001000100010000100010001000100001000100010001000010001000100011000100010001000010001000100010000100010001000100001000100010001100010001000100001000100010001000010001000100010000100010001000110001000100010000100010001000100"; break;
case 101 : holder="1111111111111111101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101010101111111111111111"; break;
case 102 : holder="1111111111111111100000011000000110111111111111011011111111111101101100000000110110110000000011011011000000001101111100000000111111110000000011111011000000001101101100000000110110110000000011011011111111111101101111111111110110000001100000011111111111111111"; break;
case 103 : holder="1111111111111111100000011000000110000001100000011000000110000001100000011000000110000001100000011000000110000001111111111111111111111111111111111000000110000001100000011000000110000001100000011000000110000001100000011000000110000001100000011111111111111111"; break;
case 104 : holder="1111111111111111100000000000000111000000000000111010000000000101100100000000100111001000000100111010010000100101100100100100100111001001100100111010010000100101100100100100100111001001100100111010010000100101110010011001001110010010010010011111111111111111"; break;
case 105 : holder="1111111111111111100000000000000110000001100000011000001001000001100001000010000110001000000100011001000000001001101000011000010110100001100001011001000000001001100010000001000110000100001000011000001001000001100000011000000110000000000000011111111111111111"; break;
case 106 : holder="1111111111111111111110001000111110001000100100011010101010010001101010101001010110001010100001011001000010010001110101011011100111010101010101011101000101000101100010010011100110001001000000111010100010101011101010101010101110001010100010011111111111111111"; break;
case 107 : holder="1111111111111111110110101010101111101010011010111111111111111111100100000000100110010000000010011111111111111111100100000000100110010000000010011111111111111111100100000000100110010000000010011111111111111111100100000000100110010000000010011111111111111111"; break;
case 108 : holder="1111111111111111100000000000000110001111111100011000111111110001100011111111000110001111111100011000111111110001100011000011000110001100001100011000111111110001100011111111000110001111111100011000111111110001100011111111000110000000000000011111111111111111"; break;
case 109 : holder="0000001111000000000001111110000000001111111100000000100110010000000010011001000000000111111000000000010110100000000000100100000001100001100001101111100000011111111111100111111100000101111000000000011110100000111111100111111111111000000111110110000000000110"; break;
case 110 : holder="0000000000000000000000000000000000000011110000000000011111100000000011111111000000011111111110000011111001111100001111011011110000111101101111000011111001111100000111111111100000001111111100000000011111100000000000111100000000000000000000000000000000000000"; break;
case 111 : holder="1111111111111111100000000000000110000000000000011000000000000001100000000000000110001000000000011010101000000001100111000011110111111111010001111001110000000001101010100000000110001000000000011000000000000001100000000000000110000000000000011111111111111111"; break;
case 112 : holder="1111111111111111100000011000000110000001100000011111111111111111100000011000000110000001100000011111111111111111100000011000000110000001100000011111111111111111100000011000000110000001100000011111111111111111100000011000000110000001100000011111111111111111"; break;
case 113 : holder="1111111111111111100000000000000110111111111111011010000000000101101001011010010110100101101001011010010110100101101001011010010110100101101001011010010110100101101011111111010110100101101001011010010110100101101001011010010110100101101001011111111111111111"; break;
case 114 : holder="1111111111111111100000000000000110110000000011011010000000000101101010100101010110101010010101011010101001010101101010100101010110101010010101011010101001010101101010100101010110101010010101011010000000000101101100000000110110000000000000011111111111111111"; break;
case 115 : holder="0000000000000000011111111111111001000000000000100101111111111010010100000000101001010111111010100101010000101010010101011010101001010101101010100101010000101010010101111110101001010000000010100101111111111010010000000000001001111111111111100000000000000000"; break;
case 116 : holder="0000000000000000000001111110000000011000000110000010001111000100010001000010001001001000000100100100100000010010010010000001001001000100001000100010001001000100000110100101100001001010010100100111101001011110010000100100001001111110011111100000000000000000"; break;
}
return holder;

  }
}

export class ActorControl extends DataControl {
  actorData: ActorData = new ActorData();
  constructor() {
    super();

this.imageSize=16;

  }
  grabImageString(nastieType: i32): Array<Array<string>> {

let tempString: Array<Array<string>> = make2DStringArray(2, 4);
switch(nastieType){
case 43 :
case 45 : tempString[0] = this.actorData.willyData(nastieType); break;
default : tempString[0] = this.actorData.baddiedata(charToLowerCase(nastieType)); break;
}
for (let counter: i32 =0; counter<4; counter++){
tempString[1][counter] = this.reverseString(tempString[0][counter]);
}
return tempString;

  }
  grabBaddie(nastieType: string, nastieColour: string, flipDir: i32): Array<Array<Image | null>> {

let tempImage: Array<Array<Image | null>> = make2DImageArray(2, 4);
let tempString: Array<string> = makeStringArray(4);
nastieType=nastieType.toLowerCase();
nastieColour=nastieColour.toLowerCase();
this.setColour(nastieColour.substring(0, 4));
tempString = this.actorData.baddiedata(nastieType.charCodeAt(0));
for (let innerCounter: i32 =0; innerCounter<4; innerCounter++){
switch(flipDir){
case 1 : tempImage[1][innerCounter] = this.StringToImage(tempString[innerCounter]);
tempImage[0][innerCounter] = this.StringToImage180(tempString[innerCounter]);
break;
case 2 : tempImage[1][innerCounter] = this.StringToImage(tempString[innerCounter]);
tempImage[0][innerCounter] = this.StringToImage(tempString[innerCounter]);
break;
case 3 : tempImage[1][innerCounter] = this.StringToImage180(tempString[innerCounter]);
tempImage[0][innerCounter] = this.StringToImage180(tempString[innerCounter]);
break;
}
tempImage[1][innerCounter] = this.setTrasparent(tempImage[1][innerCounter], DataControl.paper);
tempImage[0][innerCounter] = this.setTrasparent(tempImage[0][innerCounter], DataControl.paper);
}
return tempImage;

  }
  grabWilly(colour: string, willyType: i32): Array<Array<Image | null>> {

let tempImage: Array<Array<Image | null>> = make2DImageArray(2, 4);
let tempString: Array<string> = makeStringArray(4);
this.setColour(colour);
tempString=this.actorData.willyData(willyType);
for (let innerCounter: i32 =0; innerCounter<4; innerCounter++){
tempImage[1][innerCounter] = this.StringToImage(tempString[innerCounter]);
tempImage[1][innerCounter] = this.setTrasparent(tempImage[1][innerCounter], DataControl.paper);
tempImage[0][innerCounter] = this.StringToImage180(tempString[innerCounter]);
tempImage[0][innerCounter] = this.setTrasparent(tempImage[0][innerCounter], DataControl.paper);
}
return tempImage;

  }
}

export class ActorData {
  gameInfo: systemInfo = new systemInfo();
  constructor() {


  }
  willyData(willyType: i32): Array<string> {

let holder: Array<string> = makeStringArray(4);
switch(willyType){
case 43 : holder[0] = "0000000001100000000000111110000000000111110000000000001101000000000000111110000000000011110000000000000110000000000000111100000000000111111000000000011111100000000011110111000000001111101100000000001111000000000001110110000000000110111000000000011101110000";
holder[1] = "0000000001100000000000111110000000000111110000000000001101000000000000111110000000000011110000000000000110000000000000111100000000000110111000000000011011100000000001101110000000000111011000000000001111000000000000011000000000000001100000000000000111000000";
holder[2] = "0000000001100000000000111110000000000111110000000000001101000000000000111110000000000011110000000000000110000000000000111100000000000111111000000000011111100000000011110111000000001111101100000000001111000000000001110110000000000110111000000000011101110000";
holder[3] = "0000000001100000000000111110000000000111110000000000001101000000000000111110000000000011110000000000000110000000000000111100000000000111111000000000111111110000000111111111100000011011110110000000001111100000000001110110100000001100001110000000111000010000";
break; 
case 45 : holder[0] = "0000001111000000000000111100000000000111111000000000001101000000000000111110000000000011110000000000000110000000000000111100000000000111111000000000011111100000000011110111000000001111101100000000001111000000000001110110000000000110111000000000011101110000";
holder[1] = "0000001111000000000000111100000000000111111000000000001101000000000000111110000000000011110000000000000110000000000000111100000000000110111000000000011011100000000001101110000000000111011000000000001111000000000000011000000000000001100000000000000111000000";
holder[2] = "0000001111000000000000111100000000000111111000000000001101000000000000111110000000000011110000000000000110000000000000111100000000000111111000000000011111100000000011110111000000001111101100000000001111000000000001110110000000000110111000000000011101110000";
holder[3] = "0000001111000000000000111100000000000111111000000000001101000000000000111110000000000011110000000000000110000000000000111100000000000111111000000000111111110000000111111111100000011011110110000000001111100000000001110110100000001100001110000000111000010000";
break; 
}
return holder;

  }
  baddiedata(baddieType: i32): Array<string> {

let holder: Array<string> = makeStringArray(4);
switch(baddieType){
case 97 : holder[0] = "0000011111001000000011100111100000000110011110000000001111001000001001111100000000010111111000000011111111110000000101111000000000100111111100000000011111100000000000111000000000000011100000000000001110000000000000111000000000000011100000000000011111000000";
holder[1] = "0000001111101000000001110011100000000011001110000000000111101000000000111110000000000011111110000001111111100000000000111100000000000011111000000000001111111000000000011100000000000001110000000000001101100000000000110110000000001110001110000000001101100000";
holder[2] = "0000011111001000000011100111100000000110011110000000001111001000001001111100000000010111111000000011111111110000000101111000000000100111111100000000011111100000000000111000000000000111110000000010111011101000000111000111000000001000001000000000010001000000";
holder[3] = "0000001111101000000001110011100000000011001110000000000111101000000000111110000000000011111110000001111111100000000000111100000000000011111000000000001111111000000000011100000000000001110000000000001101100000000000110110000000001110001110000000001101100000";
break;
case 98 : holder[0] = "0000000110000000000000111100000000000011011000000000001111011000000001110010000000000110010000000000011101000000000001111010000000001101101000000000110100100000000011010010000000001100001000000000111000100000000101111101000000000100101000000000111111000000";
holder[1] = "0000000110000000000000111100000000000011011000000000001111011000000001110010000000000110010000000000011101000000000001111010000000001101101000000000110010100000000011001010000000001100001000000000111000100000000101111100000000000010101000000000011111000000";
holder[2] = "0000000110000000000000111100000000000011011000000000001111011000000001110010000000000110010000000000011101000000000001111010000000001101101000000000110100100000000011010010000000001100001000000000111000100000000101111100000000000001000000000000001111000000";
holder[3] = "0000000110000000000000111100000000000011011000000000001111011000000001110010000000000110010000000000011101000000000001111010000000001101101000000000110100100000000011010010000000001100001000000000111000100000000101111100000000000001000000000000001111000000";
break;
case 99 : holder[0] = "0000000001100000000000001101000000000000111110000000010101100000000010101011000000000101010110000001101011011000000111000011000000001000011000000001111111100000000011111110000000000111110000000000000100000000000000010000000000000010100000000000000000000000";
holder[1] = "0000000001100000000000001101000000000000111110000000000001100000000000000011000000000000000110000001011111011000000111000111000000001000001000000001010101100000000011111110000000000111110000000000000100000000000000101000000000000000000000000000000000000000";
holder[2] = "0000000001100000000000001101000000000000111110000000000001100000000000000011000000000000000110000001011111011000000111000111000000001100011000000001100001100000000010101110000000000101010000000000101010000000000000010000000000000010100000000000000000000000";
holder[3] = "0000000001100000000000001101000000000000111110000000000001100000000000000011000000000000000110000001011111011000000111000111000000001000001000000001010101100000000011111110000000000111110000000000000100000000000000101000000000000000000000000000000000000000";
break;
case 100 : holder[0] = "0000000001110000000000001110100000000001111001000000000111100100000000011110010000000000111010000000000001110000000000000001000000000000011100000000000001010000000000000111000000000000111110000010000111111000001001111111110001111111111011000000111111000100";
holder[1] = "0000000001110000000000001101100000000001100011000000000110001100000000011000110000000000110110000000000001110000000000000001000000000000011100000000000001010000000000000111000000000000011110000001000011111000000100111111110000111111111011000000111111000100";
holder[2] = "0000000001110000000000001011100000000001001111000000000100111100000000010011110000000000101110000000000001110000000000000001000000000000011100000000000001010000000000000111000000000000111110000010000111111000001001111111110001111111111011000000111111000100";
holder[3] = "0000000011100000000000010111000000000010111010000000001011101000000000101110100000000001011100000000000011100000000000000010000000000000111000000000000010100000000000001110000000000000111100000001000111110000000101111111100000111111110110000000111110001000";
break;
case 101 : holder[0] = "0001100000000000000110000000000000011000000000000001100000000000000110000000000000011000000000000001100000000000000110111111100000011011111110000001111111111000000000111111100000000001111100000000111011110000000111111110000000011011111000000001101111100000";
holder[1] = "0001100000000000000110000000000000011000000000000001100000000000000110000001000000011000011000000001100110000000000110100000000000011011111110000001111111111000000000111111100000000001111100000000111011110000000111111110000000011011111000000001101111100000";
holder[2] = "0001100000000000000110000000000000011000010000000001100010000000000110001000000000011001000000000001100100000000000110100000000000011011111110000001111111111000000000111111100000000001111100000000111011110000000111111110000000011011111000000001101111100000";
holder[3] = "0001100000000000000110000000000000011000000000000001100000000000000110000001000000011000011000000001100110000000000110100000000000011011111110000001111111111000000000111111100000000001111100000000111011110000000111111110000000011011111000000001101111100000";
break;
case 102 : holder[0] = "0000001111000000000011111111000000011111111110000001111111111000001100011000110000001110011100000110111111110110101011100111010110110001100011011001111111111001100110111101100110001100001100010100011111100010000000100100000000000010010000000000111001110000";
holder[1] = "0000001111000000000011111111000000011111111110000001111111111000001100011000110000001110011100000110111111110110101011100111010110110001100011011001111111111001100110111101100110001100001100010100011111100010000000100100000000000010010000000000111001110000";
holder[2] = "0000001111000000000011111111000000011111111110000001111111111000001100011000110000001110011100000110111111110110101011100111010110110001100011011001111111111001100110111101100110001100001100010100011111100010000000100100000000000010010000000000111001110000";
holder[3] = "0000001111000000000011111111000000011111111110000001111111111000001100011000110000001110011100000110111111110110101011100111010110110001100011011001111111111001100110111101100110001100001100010100011111100010000000100100000000000010010000000000111001110000";
break;
case 103 : holder[0] = "0000011111000000000111111111000000011100111110000011110011100000001111111000000000111110000000000011111110000000001111111110000000011111111110000001111111110000000001111100000000000111110000000000000000000000000000000000000000000000000000000000000000000000";
holder[1] = "0000011111000000000111001111000000011100111000000011111111000000001111110000000000111110000000000011111100000000001111111100000000011111111000000001111111110000000001111100000000000010100000000000001010000000000001111100000000000000000000000000000000000000";
holder[2] = "0000011111000000000111111111000000011100111110000011110011100000001111111000000000111110000000000011111110000000001111111110000000011111111110000001111111110000000001111100000000000010100000000000001010000000000000101000000000000010100000000000011111000000";
holder[3] = "0000011111000000000111111111000000011110011100000011111001111000001111111111100000111111000000000011111111111000001111111111100000011111111100000001111111110000000001111100000000000010100000000000001010000000000001111100000000000000000000000000000000000000";
break;
case 104 : holder[0] = "0000000000000000000000000000000000000000000000000000000000000000000000011000000000000001110000000000000010101000000000001111100000000000111000000000000111000000000000011110000000000001110100000000001111000000000000111110000000000111111000000011111011111000";
holder[1] = "0000000000000000000000000000000000000001100000000000000111000000000000001010100000000000111110000000000011100000000000011100000000000001111000000000000111010000000000111100000000000011111000000000011111100000000001101100000000001100001100000001000000000000";
holder[2] = "0000000110000000000000011100000000000000101010000000000011111000000000001100000000000001110000000000000111100000000000011101000000000011110000000000001111100000000000111110000000000110111000000000010001000000000001000010000000001000000100000000000000000000";
holder[3] = "0000000000000000000000000000000000000001100000000000000111000000000000001010100000000000111110000000000011100000000000011100000000000001111000000000000111010000000000111100000000000011111000000000011111100000000001101100000000001100001100000001000000000000";
break;
case 105 : holder[0] = "0000101111010000000011011011000000001111111100000000011001100000000001011010000000000010010000000000001111000000000111111111100001111111111111101110011111100111100000111100000111000111111000110000011001100000000011000011000000001000000100000011100000011100";
holder[1] = "0000101111010000000011011011000000001111111100000000011001100000000001011010000000000010010000000000001111000000000111111111100001111111111111101110011111100111100000111100000111000111111000110000011001100000000011000011000000001000000100000011100000011100";
holder[2] = "0001001111001000000111011011100000001111111100000000011001100000000001011010000000000010010000000000011111100000000011111111000000011111111110000011001111001100011000111100011001000110011000100010110000110100000001100110000000000010010000000000111001110000";
holder[3] = "0001001111001000000111011011100000001111111100000000011001100000000001011010000000000010010000000000011111100000000011111111000000011111111110000011001111001100011000111100011001000110011000100010110000110100000001100110000000000010010000000000111001110000";
break;
case 106 : holder[0] = "0001110000111000000001100110000000001100001100000110011001100110001000111100010001100111111001100011011111101100000111111111100000001111111100000000011111100000000000100100000000000101101000000000011001100000000011111111000000001101101100000000101111010000";
holder[1] = "0001110000111000000001100110000000001100001100000110011001100110001000111100010001100111111001100011011111101100000111111111100000001111111100000000011111100000000000100100000000000101101000000000011001100000000011111111000000001101101100000000101111010000";
holder[2] = "0001110000111000000001100110000000001100001100000110011001100110001000111100010001100111111001100011011111101100000111111111100000001111111100000000011111100000000000100100000000000101101000000000011001100000000011111111000000001101101100000000101111010000";
holder[3] = "0001110000111000000001100110000000001100001100000110011001100110001000111100010001100111111001100011011111101100000111111111100000001111111100000000011111100000000000100100000000000101101000000000011001100000000011111111000000001101101100000000101111010000";
break;
case 107 : holder[0] = "0000000100000000000010001001000000000101001000000000100010010000000001010010000000001000000100000000000110000000000001100110000000001000000100000000100000110000000100010100100000010010100010000000110000010000000010000001000000000110011000000000000110000000";
holder[1] = "0000000010000000000001000100000000001000100100000000010001001000000010001001000000000100000010000000000110010000000001100110000000001000000100000000100000010000000101101000100000010001011010000000100000010000000010000001000000000110011000000000000110000000";
holder[2] = "0000001000100000000010010001000000010010001000000000100100010000000100100010000000001000000100000001000110000000000001100110000000001010000100000000100100010000000100001000100000010001000010000000100010010000000010000101000000000110011000000000000110000000";
holder[3] = "0000000100000000000000001010000000000001000100000000010010100000000010010001000000000100001000000000100110000000000001100110000000001000100100000000100010010000000100010000100000010000100010000000100100010000000010010001000000000110011000000000000110000000";
break;
case 108 : holder[0] = "0000000000000000000000000000000000000010001000000000100101100000000001011100100000000011110100000001111111100000000001111111100000011111111000000001011111111000000011111111000000010010101010000000010110100000000010101011000000000000110000000000000000000000";
holder[1] = "0000000000000000000001010010000000000011010000000011000101110100000111011100110000000011110100000011111111101100000001111111010000111111111000000110011111111100000010111111001000110010101011000010010010100100000001011101000000011010110110000000000011000000";
holder[2] = "0000101000100000000101100110100000000001010100000011100101100010011001011100111000000011110100001111111111101110100001111111000101110111111001001100011111111111100010111111000100110010101011000110010010100110010010011010001000010010100100000011011010011000";
holder[3] = "0000000000000000000001010010000000000011010000000011000101110100000111011100110000000011110100000011111111101100000001111111010000111111111000000110011111111100000010111111001000110010101011000010010010100100000001011101000000011010110110000000000011000000";
break;
case 109 : holder[0] = "0000000110000000000000011000000000000001100000000000000110000000000000011000000000000001100000000000000110000000000000011000000000000001100000000000000110000000000111111111100000000001100000000000110000110000000101100111100000010110010010000000110000110000";
holder[1] = "0000000110000000000000011000000000000001100000000000000110000000000000011000000000000001100000000000000110000000000000011000000000000001100000000000000110000000000111111111100000000001100000000000110000110000000110100101100000010110011010000000110000110000";
holder[2] = "0000000110000000000000011000000000000001100000000000000110000000000000011000000000000001100000000000000110000000000000011000000000000001100000000000000110000000000111111111100000000001100000000000110000110000000100100110100000011110011010000000110000110000";
holder[3] = "0000000110000000000000011000000000000001100000000000000110000000000000011000000000000001100000000000000110000000000000011000000000000001100000000000000110000000000111111111100000000001100000000000110000110000000101100110100000011010010110000000110000110000";
break;
case 110 : holder[0] = "0000011100000000000001010000000000000111110000000000001101000000000000111110000000000011111000000000000110000000000000111100000000000110111000000000011011100000000001101110000000000111011000000000001111000000000000011000000000000001100000000000000111000000";
holder[1] = "0000011100000000000001010000000000000111110000000000001101000000000000111110000000000011111000000000000110000000000000111100000000000111111000000000011111100000000011110111000000001111101100000000001111000000000001110110000000000110111000000000011101110000";
holder[2] = "0000011100000000000001010000000000000111110000000000001101000000000000111110000000000011111000000000000110000000000000111100000000000111111000000000111111110000000111111111100000011011110110000000001111100000000001110110100000001100001110000000111000010000";
holder[3] = "0000011100000000000001010000000000000111110000000000001101000000000000111110000000000011111000000000000110000000000000111100000000000111111000000000011111100000000011110111000000001111101100000000001111000000000001110110000000000110111000000000011101110000";
break;
case 111 : holder[0] = "0000000110000000000000011000000000000001100000000000000110000000000000010000000000000001000000000000000110000000000000011000000000000001100000000000000110000000000000111010000000001001100100000001111111111000000111111111000000000000000100000000011101100000";
holder[1] = "0000000110000000000000110100000000000101101000000000010110100000000010011001000000001001100100000000010110100000000001011010000000000011010000000000000110000000000001011100000000001001100100000001111111111000000011111111100000001000000000000000011011100000";
holder[2] = "0000000110000000000000101100000000000101101000000000100110010000000100011000100000010001100010000000100110010000000001011010000000000010110000000000000110000000000001101110000000001001100000000000111111111000000111111111100000001000000100000000010111000000";
holder[3] = "0000000110000000000000011000000000000010110000000000001111000000000001011010000000000101101000000000001111000000000000101100000000000001100000000000000110000000000001110110000000000001100100000001111111110000000111111111100000001000000100000000001110100000";
break;
case 112 : holder[0] = "0000000000111100000000111111111000011111111111100110001111000110111010100001000011101000000100001110111111110000000001111110000000001100001100000000101111010000000110111101100000011100001110000011111111111100001111111111110000111111111111000011111111111100";
holder[1] = "0000000000000000001111111111110001100011110001101110101111010111111010000001011100001111111100000000011111100000000011000011000000001011110100000001101111011000000111000011100000111111111111000011111111111100001111111111110000111111111111000000000000000000";
holder[2] = "0011110000000000011111111100000001111111111110000110001111000110000010000101011100001000000101110000111111110111000001111110000000001100001100000000101111010000000110111101100000011100001110000011111111111100001111111111110000111111111111000011111111111100";
holder[3] = "0000000000000000001111111111110001100011110001101110101111010111111010000001011100001111111100000000011111100000000011000011000000001011110100000001101111011000000111000011100000111111111111000011111111111100001111111111110000111111111111000000000000000000";
break;
case 113 : holder[0] = "0000110000110000000111100101100000010010010110000000110000110000000000011000000000011111111110000000101001010000000000100100000000000010010000000000001111000000000000011000000000000001100000000000001111000000000001111110000000000000000000000000000000000000";
holder[1] = "0000110000110000000101100100100000010110011110000000110000110000000000011000000000011111111110000000101001010000000000100100000000000010010000000000001111000000000000011000000000000001100000000000000110000000000000011000000000000011110000000000011111100000";
holder[2] = "0000110000110000000100100110100000011110011010000000110000110000000000011000000000011111111110000000101001010000000000100100000000000010010000000000001111000000000000011000000000000001100000000000001111000000000001111110000000000000000000000000000000000000";
holder[3] = "0000110000110000000110100111100000011010010010000000110000110000000000011000000000011111111110000000101001010000000000100100000000000010010000000000001111000000000000111100000000000111111000000000000000000000000000000000000000000000000000000000000000000000";
break;
case 114 : holder[0] = "0000000000000000000001000010000000000100001000000001001001001000010010111101001000101100001101001001001111001001101001111110010101000110011000101000011001100001010001111110001000100011110001000001000000001000000011000011000000000011110000000000000000000000";
holder[1] = "0000000000000000000000000000000000000011110000000000110000110000000100100100100000101010010101000101111111111010111101101111111101000111111000100010001111000100000100000000100000001100001100000000001111000000000000000000000000000000000000000000000000000000";
holder[2] = "0000000000000000000000111100000000001100001100000001000000001000001000000000010001000000000000101000000000000001010000000000001000100000000001001101000000001011001011000011010001001011110100100001001001001000000000100100000000000000000000000000000000000000";
holder[3] = "0000000000000000000000000000000000000011110000000000110000110000000100000000100000100000000001000100000000000010111110000001111101010111111010100010101111010100000100100100100000001100001100000000001111000000000000000000000000000000000000000000000000000000";
break;
case 115 : holder[0] = "0000001111000000111111111111111110101011110101011111111111111111000100111100100000101001100101000001010110101000000010111101000000000101101000000000001111000000000000111100000000000101101000000000101001010000000101000010100000101000000101000001000000001000";
holder[1] = "0000001111000000111111111111111110101011110101011111111111111111000100111100100000101001100101000001010110101000000010111101000000000101101000000000001111000000000000111100000000000101101000000000101001010000000101000010100000101000000101000001000000001000";
holder[2] = "0000001111000000111111111111111110101011110101011111111111111111000100111100100000101001100101000001010110101000000010111101000000000101101000000000001111000000000000111100000000000101101000000000101001010000000101000010100000101000000101000001000000001000";
holder[3] = "0000001111000000111111111111111110101011110101011111111111111111000100111100100000101001100101000001010110101000000010111101000000000101101000000000001111000000000000111100000000000101101000000000101001010000000101000010100000101000000101000001000000001000";
break;
case 116 : holder[0] = "0000000000000000000000000000000000000011110000001111111111111111101010111101010111111111111111110001001111001000001010011001010000010101101010000000101111010000000001011010000000000011110000000000001111000000001001011010000001001010010101000001010000101010";
holder[1] = "0000000000000000000000000000000000000000000000000000000000000111000000111111110111111111110101111010101111111000111111111100000000000011110000000000000110000000000101011010010000000011110000000000001111000000001001011010000001001010010101000001010000101010";
holder[2] = "0000000000000000000000000000000000000000000000000000000000100000000000100000001000000000000101010000001111001110000011111101010011001011110010001011011111000010111000111100100000110001100000010000011111100100110000111100100000010111110000100010001111111100";
holder[3] = "0000000000000000000000010000000000000000000000000000100000100000000000000000000000000000000000000010000100000010000000000001000100000011100010100000111010010000010010111100000000110111000000100110001011000000001100010000000100000101111000101100001101000100";
break;
case 53 : holder[0] = "0000000000000000000000000000000000000000000000000000000000000000000000000000000000000010000000000000000000000000000000000010000000010000000010000000101010000100000000000010000001100101000000000010001001101000000010001010000000000011110100000001011111100000";
holder[1] = "0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000010000000000000000000100000000100000000000000000000000000000000010100010000000000000110100000100010101000000000110111010000";
holder[2] = "0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000100000000000000000100000000010000000000000000010110000000000011101100000";
holder[3] = "0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000";
break;
case 117 : holder[0] = "0110000110000110100111111111100110011111111110010110000110000110000000111100000011111111111111111000000000000001101010101010100110011111111111011011010101011001100100000000110110110101010110011001111111111101101010101010100110000000000000011111111111111111";
holder[3] = "0001110110111000001011110100010000101111010001000001110110111000000000111100000011111111111111111010101010101011110000000000000110010101010100111100111111111001100110101011001111001111111110011001010101010011110000000000000110101010101010111111111111111111";
holder[2] = "0000011111100000000010000001000000001000000100000000011111100000000000111100000011111111111111111111111111111111110101010101011111100000000000111100101010100111111001111111001111001010101001111110000000000011110101010101011111111111111111111111111111111111";
holder[1] = "0001110110111000001000101111010000100010111101000001110110111000000000111100000011111111111111111101010101010101101111111111111111101010101011011011000000000111111001010100110110110000000001111110101010101101101111111111111111010101010101011111111111111111";
break;
case 118 : holder[0] = "0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000111111111100000010000001110000001111111111000000100000100100000011111110010000001111111111000";
holder[1] = "0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001111111111000000100000011100000011111111110000001000001001000000111111100100000011111111110000000000000000000000000000000000000000000000000000000000000000000";
holder[2] = "0000000000000000000000000000000000000000000000000000000000000000000111111111100000010000001110000001111111111000000100000100100000011111110010000001111111111000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000";
holder[3] = "0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001111111111000000100000011100000011111111110000001000001001000000111111100100000011111111110000000000000000000000000000000000000000000000000000000000000000000";
break;
case 119 : holder[0] = "0000000000000000000000001000000000000001010000000000001010100000000001010101000000000100101000000000100001000000000010000000110000001000000011000000010000010000000001111111100000000011111111000000000111111000000000001111000000000000101010000000000100100100";
holder[1] = "0000101010000000000001010100000000001010100000000000010101000000000010000000000000010000000000000000100000000000000010000000110000001000000011000000010000010000000001111111100000000011111111000000000111111000000000001111000000000000101010000000000100100100";
holder[2] = "0000000000000000000100000000000000101000000000000101010000000000101010100000000001010001000000000010000100000000000000010000110000000010000011000000001000010000000000111111100000000011111111000000000111111000000000001111000000000000101010000000000100100100";
holder[3] = "0001010100000000001010100000000000010101000000000010101000000000000000010000000000000001000000000000000100000000000000010000110000000010000011000000001000010000000000111111100000000011111111000000000111111000000000001111000000000000101010000000000100100100";
break;
case 120 : holder[0] = "0101010101010101111111111111111111111111111111110000100000010000000010000001000000001000000100001111100000011111010101010101010111111111111111111111111111111111000010000001000000001000000100000000100000010000010110000001010111111111111111111111111111111111";
holder[1] = "0000000000000000010101010101010111111111111111111111111111111111000010000001000011111000000111110000100000010000001111111111111000111000000111100000100000010000010111111111010111111111111111111111111111111111000000000000000011111111111111110000000000000000";
holder[2] = "0000000000000000000000000000000011111111111111110101010101010101111111111111111111111111111111110000100000010000001110000001111000111111111111100000100000010000111110000001111101011111111101011111111111111111111111111111111100000000000000000000000000000000";
holder[3] = "0000000000000000010101010101010111111111111111111111100000011111000010000001000001010101010101011111111111111111111111111111111101111000000111011111100000011111111110000001111100001000000100000101010101010101111111111111111111111111111111110000000000000000";
break;
case 121 : holder[0] = "0000000000000000000001111110000000001001100100000000111111110000000011011011000000001110011100000000011111100000000001000010000000001000000100000000100000010000000100000000100000010000000010000010000000000100001100000000010000110000000011000000000000001100";
holder[1] = "0000011111100000000010011001000000001111111100000000110110110000000011100111000000000111111000000000001001000000000000100100000000000010010000000000010000100000000001000010000000000100001000000000100000010000000010000001000000001100001100000000110000110000";
holder[2] = "0000000000000000000001111110000000001001100100000000111111110000000011011011000000001110011100000000011111100000000001000010000000001000000100000000100000010000000100000000100000010000000010000010000000000100001000000000110000110000000011000011000000000000";
holder[3] = "0000000000000000000000000000000000000000000000000000011111100000000010011001000000001111111100000000110110110000000011100111000000000111111000000000100000010000000100000000100000100000000001000100000000000010100000000000000111000000000000111100000000000011";
break;
case 122 : holder[0] = "0000001111000000000011100111000000010011110010000011000110001100001110011001110001011111111110100100110110110001010001001001000110000010010010011000001001001010010001001001010000100101001001000010100100100010000010001001000000000100010010000000000001000000";
holder[1] = "0000001111000000000011100111000000010011110010000011000110001100001110011001110001011111111110100100110110110010001010010001001000100100100100010100001001001001100000100100101010000100010010100100100010010001000010010010000000001001000000000000000010000000";
holder[2] = "0000001111000000000011100111000000010011110010000011000110001100001110011001110001011111111110101000110110110010100001001010010001001001001001000010100100010010001001001000100101000010010010011000001001010010000001001001000000001000100010000000000001000000";
holder[3] = "0000001111000000000011100111000000010011110010000011000110001100001110011001110001011111111110100100110110110001100001010001000110000100100100100100100010100100001010010010010000101001000100100100010010001001000000100100100000000010010100000000010000000000";
break;
case 48 : holder[0] = "0000001101000000000011110111000000111111001111000011111101001100010111110110011001011111011101101001111101111111000000000111111110001110000000001000111011111111010001101111111001000000111100100010000000000100001100000000110000001100001100000000001011000000";
holder[1] = "0000001111000000000011111111000000111111101011000011111111001100010111111100011001000111101101101001100110111111100111100111111110001110011111111000110110011111010001011110011001000001111100100010000000000100001100000000110000001100001100000000001111000000";
holder[2] = "0000001111000000000011111111000000101111101111000011011111001000010110111110011001011101111001101001111011011111100111100011111110001100011111111000101101111111010001111011111001000001110000100000000000000100001100000000010000001100001100000000001111000000";
holder[3] = "0000001111000000000010111111000000111101101111000011110111001100010111011110011001011110111101001001111011100011100111100001111110001000011111111000011101111111000001110111111001000001101100100010000000000100001100000000110000001100000100000000001111000000";
break;
case 49 : holder[0] = "0000000001100000000000001100000000000001100000000000001110000000000001110100000000001100101010000000100001011100000000000011110000000000011001000011000011101100001100011000010000111111111111000011111000100000001100001000100000110001010101000000000010001000";
holder[1] = "0000000001100000000000001100000000000001100000000000001110000000000001110100000000001100101010000000100001011100000000000011110000000000011001000011000011101100001100011000010000111111111111000011111000100000001100001000100000110001010101000000000010001000";
holder[2] = "0000000001100000000000001100000000000001100000000000001110000000000001110100000000001100101010000000100001011100000000000011110000000000011001000011000011101100001100011000010000111111111111000011111000100000001100001000100000110001010101000000000010001000";
holder[3] = "0000000001100000000000001100000000000001100000000000001110000000000001110100000000001100101010000000100001011100000000000011110000000000011001000011000011101100001100011000010000111111111111000011111000100000001100001000100000110001010101000000000010001000";
break;
case 50 : holder[0] = "0000001111000000000000100100000000000001100000000001101111011000000101111110100000010111111010000001101111011000000010011001000000001010010100000000101111010000000011111111000000000001100000000000110000110000000101100110100000010010010010000000110000110000";
holder[1] = "0000001001000000000000011000000000000011110000000001011111101000000011100111000000001110011100000001011111101000000010111101000000001001100100000000101001010000000011111111000000000001100000000000110000110000000100100101100000010110010010000000110000110000";
holder[2] = "0000000110000000000000111100000000000011110000000000111001110000000111011011100000011101101110000000111001110000000010111101000000001011110100000000100110010000000011111111000000000001100000000000110000110000000100100100100000011010010110000000110000110000";
holder[3] = "0000001111000000000000111100000000000010010000000001110110111000000110111101100000011011110110000001110110111000000010100101000000001011110100000000101111010000000011111111000000000001100000000000110000110000000110100100100000010010011010000000110000110000";
break;
case 51 : holder[0] = "0011100000000000111111100000000010111111100000001011101111100000101110001111100010111110001111101011100110001111101110000110001110111001100110011011111001100011101110011000110010100110001100001001100011000000101000110000000011001100000000000111000000000000";
holder[1] = "0000001111000000000001110100000000000110001000000000111010100000000011001001000000011101010100000001100101001000001110101010100000110010101001000111010001010100011001000101001011111111111010101111111111101001111111111111010101000000000000110111111111111110";
holder[2] = "0000000000001110000000000011001100000000110001010000001100011001000011000110010100110001100111011100011001111101100110011001110111000110000111011111000110011101011111000111110100011111000111010000011111011101000000011111110100000000011111110000000000011100";
holder[3] = "0111111111111110100000000000001010101111111111111001011111111111010101111111111101001010001001100010101000101110001001010100110000010101010111000001001010011000000010101011100000001001001100000000010101110000000001000110000000000010111000000000001111000000";
break;
case 52 : holder[0] = "0000000000000000000000000000000000001110011100000100000110000010001001111110010000011111111110001000111111110001011110100101111000011001100110000001111001111000111111000011111100010100001010000001111111011000000011000111000000000111111000000000000110000000";
holder[1] = "0000000000000000000011000011000000000010010000000000000110000000000001111110000001001111111100100011111111111100000011100111000011011001100110110011111001111100000111000011100000110100001011001101101111111011000011100011000000000111111000000000000110000000";
holder[2] = "0000010000100000000001000010000000000010010000000000000110000000000001111110000000001111111100000111111111111110000010100101000100011001100110000111111001111110100111000011100100010100001110000011101111011100010011010011001001000111111000100000000110000001";
holder[3] = "0000000000000000000011000011000000000010010000000000000110000000000001111110000001101111111101100001100110011000000010100101000011111001100111110001111001111000000111000011100001111100001011101001101111011001000011001011000000000111111000000000000110000000";
break;
}
return holder;

  }
}

export class Banner {
  gameInfo: systemInfo = new systemInfo();
  posX: i32 = 0;
  posX2: i32 = 0;
  posY: i32 = 0;
  posY2: i32 = 0;
  width: i32 = 0;
  height: i32 = 0;
  graphicsHold: Graphics = new Graphics();
  currentColour: Color = Color.black;
  textToShow: Array<i32> = new Array<i32>(64);
  characterStore: Array<i32> = new Array<i32>(64);
  constructor() {


  }
  setXY(xPos: i32, yPos: i32): void {

this.posX = xPos;
this.posY = yPos;
this.posX2 = xPos;
this.posY2 = yPos;

  }
  setBanner(xPos: i32, yPos: i32, textToChange: string, bufferStore: Graphics): Graphics {

this.width = systemInfo.cellSize;
this.height = systemInfo.cellSize;
this.graphicsHold = bufferStore;
this.midBanner(xPos, yPos, textToChange, false);
bufferStore = this.graphicsHold;
return bufferStore;

  }
  setBannerColored(xPos: i32, yPos: i32, textToChange: string, bufferStore: Graphics, startColour: Color): Graphics {

this.currentColour=startColour;
this.width = systemInfo.cellSize;
this.height = systemInfo.cellSize;
this.graphicsHold = bufferStore;
this.midBanner(xPos, yPos, textToChange, true);
bufferStore = this.graphicsHold;
return bufferStore;

  }
  altSetBanner(xPos: i32, yPos: i32, scale: i32, textToChange: string, bufferStore: Graphics): Graphics {

this.width = scale*systemInfo.cellSize;
this.height = scale*systemInfo.cellSize;
this.graphicsHold = bufferStore;
this.altBanner(xPos, yPos, textToChange);
bufferStore = this.graphicsHold;
return bufferStore;

  }
  midBanner(xPos: i32, yPos: i32, textToChange: string, isColoured: bool): void {

this.setXY(xPos, yPos);
this.textToShow = strToCharArray(textToChange);
for (let counter: i32 =0; counter<textToChange.length; counter++){
if(isColoured==true){this.graphicsHold.setColor(this.currentColour);}
this.textStore(this.textToShow, counter);
this.displayControlText(8, 8);
this.posY=this.posY2;
this.posX2+=this.width*8;
this.posX=this.posX2;
if((isColoured==true)&&(textToChange.charCodeAt(counter)!=32)){this.currentColour=this.gameInfo.nextColour(this.currentColour);}
}

  }
  altBanner(xPos: i32, yPos: i32, textToChange: string): void {

this.setXY(xPos, yPos);
this.textToShow = strToCharArray(textToChange);
for (let counter: i32 =0; counter<textToChange.length; counter++){
this.specialtextStore(this.textToShow, counter);
this.displayControlText(5, 5);
this.posY=this.posY2;
if(textToChange.charCodeAt(0)!=73){this.posX2+=this.width*6;}else{this.posX2+=this.width*5;}
this.posX=this.posX2;
}

  }
  displayControlText(outerCounterMax: i32, innerCounterMax: i32): void {

let worldCounter: i32 = 0;
for (let outerCounter: i32 =0; outerCounter<outerCounterMax; outerCounter++){
for (let innerCounter: i32 =0; innerCounter<innerCounterMax; innerCounter++){
if(this.characterStore[worldCounter]==49){
this.graphicsHold.fillRect(this.posX, this.posY, this.width, this.height);
}
this.posX+=this.width;
if(worldCounter<64){worldCounter++;}
}
this.posX=this.posX2;
this.posY+=this.height;
}

  }
  specialtextStore(textStore: Array<i32>, counter: i32): void {

let tempString: string = " ";
switch(textStore[counter]){
case 32 : tempString="0000000000000000000000000"; break;
case 77 : tempString="1000111011101011000110001"; break;
case 73 : tempString="0111000100001000010001110"; break;
case 78 : tempString="1000111001101011001110001"; break;
case 69 : tempString="1111110000111111000011111"; break;
case 82 : tempString="1111010001111101010010011"; break;
case 65 : tempString="0111010001100011111110001"; break;
case 67 : tempString="0111010001100001000101110"; break;
}
this.characterStore = strToCharArray(tempString);

  }
  textStore(textStore: Array<i32>, counter: i32): void {

let tempString: string = " ";
switch(textStore[counter]){
case 42 : tempString="0000000000000000001010000001000001111100000100000010100000000000"; break;
case 44 : tempString="0000000000000000000000000000000000000000000100000001000000100000"; break;
case 38 : tempString="0000000000010000001010000001000000101010010001000011101000000000"; break;
case 47 : tempString="0000000000000000000000100000010000001000000100000010000000000000"; break;
case 40 : tempString="0000000000000100000010000000100000001000000010000000010000000000"; break;
case 41 : tempString="0000000000100000000100000001000000010000000100000010000000000000"; break;
case 61 : tempString="0000000000000000000000000011111000000000001111100000000000000000"; break;
case 45 : tempString="0000000000000000000000000000000000111110000000000000000000000000"; break;
case 46 : tempString="0000000000000000000000000000000000000000000110000001100000000000"; break;
case 39: tempString="0000000000001000000100000000000000000000000000000000000000000000"; break;
case 247 : tempString="0011110001000010100110011010000110100001100110010100001000111100"; break;
case 32 : tempString="0000000000000000000000000000000000000000000000000000000000000000"; break;
case 57 : tempString="0000000000111100010000100100001000111110000000100011110000000000"; break;
case 56 : tempString="0000000000111100010000100011110001000010010000100011110000000000"; break;
case 55 : tempString="0000000001111110000000100000010000001000000100000001000000000000"; break;
case 54 : tempString="0000000000111100010000000111110001000010010000100011110000000000"; break;
case 53 : tempString="0000000001111110010000000111110000000010010000100011110000000000"; break;
case 52 : tempString="0000000000001000000110000010100001001000011111100000100000000000"; break;
case 51 : tempString="0000000000111100010000100000110000000010010000100011110000000000"; break;
case 50 : tempString="0000000000111100010000100000001000111100010000000111111000000000"; break;
case 49 : tempString="0000000000011000001010000000100000001000000010000011111000000000"; break;
case 48 : tempString="0000000000111100010001100100101001010010011000100011110000000000"; break;
case 90 : tempString="0000000001111110000001000000100000010000001000000111111000000000"; break;
case 89 : tempString="0000000010000010010001000010100000010000000100000001000000000000"; break;
case 88 : tempString="0000000001000010001001000001100000011000001001000100001000000000"; break;
case 87 : tempString="0000000001000010010000100100001001000010010110100010010000000000"; break;
case 86 : tempString="0000000001000010010000100100001001000010001001000001100000000000"; break;
case 85 : tempString="0000000001000010010000100100001001000010010000100011110000000000"; break;
case 84 : tempString="0000000011111110000100000001000000010000000100000001000000000000"; break;
case 83 : tempString="0000000000111100010000000011110000000010010000100011110000000000"; break;
case 82 : tempString="0000000001111100010000100100001001111100010001000100001000000000"; break;
case 81 : tempString="0000000000111100010000100100001001010010010010100011110000000000"; break;
case 80 : tempString="0000000001111100010000100100001001111100010000000100000000000000"; break;
case 79 : tempString="0000000000111100010000100100001001000010010000100011110000000000"; break;
case 78 : tempString="0000000001000010011000100101001001001010010001100100001000000000"; break;
case 77 : tempString="0000000001000010011001100101101001000010010000100100001000000000"; break;
case 76 : tempString="0000000001000000010000000100000001000000010000000111111000000000"; break;
case 75 : tempString="0000000001000100010010000111000001001000010001000100001000000000"; break;
case 74 : tempString="0000000000000010000000100000001001000010010000100011110000000000"; break;
case 73 : tempString="0000000000111110000010000000100000001000000010000011111000000000"; break;
case 72 : tempString="0000000001000010010000100111111001000010010000100100001000000000"; break;
case 71 : tempString="0000000000111100010000100100000001001110010000100011110000000000"; break;
case 70 : tempString="0000000001111110010000000111110001000000010000000100000000000000"; break;
case 69 : tempString="0000000001111110010000000111110001000000010000000111111000000000"; break;
case 68 : tempString="0000000001111000010001000100001001000010010001000111100000000000"; break;
case 67 : tempString="0000000000111100010000100100000001000000010000100011110000000000"; break;
case 66 : tempString="0000000001111100010000100111110001000010010000100111110000000000"; break;
case 65 : tempString="0000000000111100010000100100001001111110010000100100001000000000"; break;
case 122 : tempString="0000000000000000011111000000100000010000001000000111110000000000"; break;
case 121 : tempString="0000000000000000010001000100010001000100001111000000010000111000"; break;
case 120 : tempString="0000000000000000010001000010100000010000001010000100010000000000"; break;
case 119 : tempString="0000000000000000010001000101010001010100010101000010100000000000"; break;
case 118 : tempString="0000000000000000010001000100010000101000001010000001000000000000"; break;
case 117 : tempString="0000000000000000010001000100010001000100010001000011100000000000"; break;
case 116 : tempString="0000000000010000001110000001000000010000000100000000110000000000"; break;
case 115 : tempString="0000000000000000001110000100000000111000000001000111100000000000"; break;
case 114 : tempString="0000000000000000000111000010000000100000001000000010000000000000"; break;
case 113 : tempString="0000000000000000001111000100010001000100001111000000010000000110"; break;
case 112 : tempString="0000000000000000011110000100010001000100011110000100000001000000"; break;
case 111 : tempString="0000000000000000001110000100010001000100010001000011100000000000"; break;
case 110 : tempString="0000000000000000011110000100010001000100010001000100010000000000"; break;
case 109 : tempString="0000000000000000011010000101010001010100010101000101010000000000"; break;
case 108 : tempString="0000000000010000000100000001000000010000000100000000110000000000"; break;
case 107 : tempString="0000000000100000001010000011000000110000001010000010010000000000"; break;
case 106 : tempString="0000000000000100000000000000010000000100000001000010010000011000"; break;
case 105 : tempString="0000000000010000000000000011000000010000000100000011100000000000"; break;
case 104 : tempString="0000000001000000010000000111100001000100010001000100010000000000"; break;
case 103 : tempString="0000000000000000001111000100010001000100001111000000010000111000"; break;
case 102 : tempString="0000000000001100000100000001100000010000000100000001000000000000"; break;
case 101 : tempString="0000000000000000001110000100010001111000010000000011110000000000"; break;
case 100 : tempString="0000000000000100000001000011110001000100010001000011110000000000"; break;
case 99 : tempString="0000000000000000000111000010000000100000001000000001110000000000"; break;
case 98 : tempString="0000000000100000001000000011110000100010001000100011110000000000"; break;
case 97 : tempString="0000000000000000001110000000010000111100010001000011110000000000"; break;
}
this.characterStore = strToCharArray(tempString);

  }
}

export class Special {
  gameInfo: systemInfo = new systemInfo();
  swordfishFlash: Array<Image | null> = makeImageArray(8);
  titletopFlash: Array<Image | null> = makeImageArray(8);
  swordFishImage: Image | null = null;
  titletopImage: Image | null = null;
  titlemidImage: Image | null = null;
  globalCounter: i32 = 0;
  programState: string = "LoadingScreen";
  titleState: string = "IntroMusic";
  scrolleyText: string = "";
  willyCounter: i32 = 0;
  constructor(specialControl: SpecialControl, level: Level) {

this.globalCounter=0;
this.grabImages(specialControl, level);
this.flashDataSetup(specialControl, level);

  }
  loadingScreenInit(): void {
this.globalCounter=0;
  }
  loadingScreen(bufferStore: Graphics, drawGame: DrawGame): Graphics {

if(this.globalCounter<=16){
bufferStore = drawGame.drawLoadingScreen(bufferStore, 0);
}else{
bufferStore = drawGame.drawLoadingScreen(bufferStore, 1);
if(this.globalCounter>=32){this.globalCounter=0;}
}
this.globalCounter++;
return bufferStore;

  }
  titleScreenBackground(bufferStore: Graphics, drawGame: DrawGame, willy: Willy): Graphics {

bufferStore = drawGame.drawTitleScreen(bufferStore, this.scrolleyText);
bufferStore.drawImage(this.titletopImage, 0, 0, systemInfo.ScreenWidth, (systemInfo.blockSize*8));
bufferStore.drawImage(this.titlemidImage, 0, (8*16), systemInfo.ScreenWidth, (systemInfo.blockSize*8));
switch(this.willyCounter){
case 0 : bufferStore.drawImage(willy.animate[1][0], (systemInfo.blockSize*29)-8, systemInfo.blockSize*9, systemInfo.blockSize*2, systemInfo.blockSize*2); break;
case 1 : bufferStore.drawImage(willy.animate[1][0], (systemInfo.blockSize*29), systemInfo.blockSize*9, systemInfo.blockSize*2, systemInfo.blockSize*2); break;
case 2 : bufferStore.drawImage(willy.animate[0][3], (systemInfo.blockSize*29)-4, systemInfo.blockSize*9, systemInfo.blockSize*2, systemInfo.blockSize*2); break;
case 3 : bufferStore.drawImage(willy.animate[0][1], (systemInfo.blockSize*29)+4, systemInfo.blockSize*9, systemInfo.blockSize*2, systemInfo.blockSize*2); break;
}
return bufferStore;

  }
  titleScreenIntroMusic(bufferStore: Graphics, drawGame: DrawGame): Graphics {

bufferStore=drawGame.drawPianoPlayer(bufferStore, this.globalCounter);
this.globalCounter++;
if(this.globalCounter>70){this.titleState="Scrolley"; this.globalCounter=0;}
return bufferStore;

  }
  titleScreenScrolleyText(specialControl: SpecialControl): void {

if(this.globalCounter%10==0){if(this.willyCounter==3){this.willyCounter=0;}else{this.willyCounter++;}}
if((this.globalCounter%4==0)||(this.globalCounter==0)){
this.scrolleyText = specialControl.grabScrolleyText(Level.gameDev.toLowerCase().charCodeAt(0));
if(((this.globalCounter/4)+32)>=this.scrolleyText.length){this.titleState="PreviewInit"; this.globalCounter=0;}
this.scrolleyText = this.scrolleyText.substring((this.globalCounter/4), (this.globalCounter/4)+32);
}
this.globalCounter++;

  }
  flashDataSetup(specialControl: SpecialControl, level: Level): void {

let tempColour: Color = Color.white;
for (let counter: i32 =0; counter<8; counter++){
this.swordfishFlash[counter]=specialControl.grabSwordFish();
this.swordfishFlash[counter]=specialControl.setTrasparent(this.swordfishFlash[counter], Color.black);
this.swordfishFlash[counter]=specialControl.setMono(this.swordfishFlash[counter], Color.black, tempColour);
this.titletopFlash[counter]=specialControl.grabTitleTop(Level.gameDev);
this.titletopFlash[counter]=specialControl.replaceColour(this.titletopFlash[counter], Color.black, Color.cyan);
this.titletopFlash[counter]=specialControl.setMono(this.titletopFlash[counter], Color.cyan, tempColour);
tempColour=this.gameInfo.nextColour(tempColour);
}

  }
  grabImages(specialControl: SpecialControl, level: Level): void {

this.swordFishImage=specialControl.grabSwordFish();
this.titletopImage=specialControl.grabTitleTop(Level.gameDev);

  }
}

export class SpecialControl extends DataControl {
  specialData: SpecialData = new SpecialData();
  constructor() {
    super();

DataControl.colourLock=false;

  }
  grabScrolleyText(textType: i32): string {

return (this.specialData.ScrolleyText(textType));

  }
  setColourLock(paperColour: Color, inkColour: Color): void {

DataControl.colourLock=true;
DataControl.paper=paperColour;
DataControl.ink=inkColour;

  }
  grabMonty(): Array<Image | null> {

let Monty: Array<Image | null> = makeImageArray(4);
Monty[0] = this.grabGameOver("gl", "BOWO");
Monty[1] = this.grabGameOver("gf", "BOWO");
Monty[3] = this.grabGameOver("gp", "BOWO");
return Monty;

  }
  grabGameOver(setPiece: string, setPieceColour: string): Image | null {

let backgroundString: string = " ";
let tempImage: Image | null = null;
setPiece=setPiece.toLowerCase();
setPieceColour=setPieceColour.toLowerCase();
backgroundString=this.specialData.gameOverData(setPiece.charCodeAt(1)); this.imageSize=16;
this.setColour(setPieceColour.substring(0, 4));
tempImage = this.StringToImage(backgroundString);
return tempImage;

  }
  StringToImageSized(setPieceChar: string, size: i32): Image | null {

let offscreenImage: Image | null = null;
let bufferStore: Graphics;
let valueHolder: i32 = 0;
offscreenImage = createImage(size,size);
bufferStore = offscreenImage.getGraphics();
if(DataControl.colourLock==false){DataControl.paper=Color.cyan;}
for (let outerCounter: i32 =0; outerCounter<size; outerCounter++){
for (let innerCounter: i32 =0; innerCounter<size; innerCounter++){
valueHolder = charNumericValue(setPieceChar.charCodeAt(innerCounter+(outerCounter*size)));
if(valueHolder==3){DataControl.paper=this.colourStore(valueHolder); bufferStore.setColor(DataControl.paper);}
else{DataControl.ink=this.colourStore(valueHolder); bufferStore.setColor(DataControl.ink);}
bufferStore.drawRect(innerCounter, outerCounter, 1, 1);
}
}
return offscreenImage;

  }
  grabSwordFish(): Image | null {

let offscreenImage: Image | null = null;
let bufferStore: Graphics;
offscreenImage = createImage(systemInfo.blockSize*2, systemInfo.blockSize*2);
bufferStore = offscreenImage.getGraphics();
let swordFishString: string = "";
let colourStore: Array<string> = ["BOCO", "BOCO", "BOYO", "BOWO"];
let yPos: i32 = 0;
let xPos: i32 = 0;
this.imageSize=8;
for (let counter: i32 =0; counter<4; counter++){
this.setColour(colourStore[counter]);
swordFishString=this.specialData.swordFishData(counter);
bufferStore.drawImage(this.StringToImage(swordFishString), xPos, yPos, systemInfo.blockSize, systemInfo.blockSize);
if(counter==1){yPos=systemInfo.blockSize;}
if((counter==0)||(counter==2)){xPos=systemInfo.blockSize;}else{xPos=0;}
}
return offscreenImage;

  }
  grabTitleTop(gameDev: string): Image | null {

let offscreenImage: Image | null = null;
let bufferStore: Graphics;
let tempString: string = "";
let tempImage: Image | null = null;
offscreenImage = createImage(systemInfo.ScreenWidth, (systemInfo.blockSize*8));
bufferStore = offscreenImage.getGraphics();
for (let counter: i32 =0; counter<64; counter++){
tempString=this.specialData.grabTitleTop(counter); 
if((counter==14)&&(gameDev=="Bug-Byte")){tempString=this.specialData.grabTitleTop(141);}
tempImage=this.StringToImageSized(tempString, 16);
let tempValue: i32 = (systemInfo.blockSize*2);
let yPos: i32 = (counter/16)*tempValue;
let xPos: i32 = (counter%16)*tempValue;
bufferStore.drawImage(tempImage, xPos, yPos, (systemInfo.blockSize*2), (systemInfo.blockSize*2));
}
offscreenImage=this.setTrasparent(offscreenImage, Color.black);
return offscreenImage;

  }
  grabTitleMid(): Image | null {

let offscreenImage: Image | null = null;
let bufferStore: Graphics;
let tempString: string = "";
let tempImage: Image | null = null;
offscreenImage = createImage(systemInfo.ScreenWidth, (systemInfo.blockSize*8));
bufferStore = offscreenImage.getGraphics();
let yPos: i32 = 0;
let xPos: i32 = 0;
let size: i32 = 8;
let xcounter: i32 = 0;
for (let ocounter: i32 =0; ocounter<5; ocounter++){
if((ocounter==0)||(ocounter==2)){size=8; }else{size=16; }
for (let counter: i32 =0; counter<((32/size)*8); counter++){
if(size==8){tempString=this.specialData.grabTitleMid8(xcounter);
}else{tempString=this.specialData.grabTitleMid16(counter+xcounter);}
tempImage=this.StringToImageSized(tempString, size);
bufferStore.drawImage(tempImage, xPos, yPos, size*2, size*2);
xPos+=size*2;
}
yPos+=size*2;
xPos=0;
if(size==16){xcounter+=16;}
}
return offscreenImage;

  }
  colourStore(whichColour: i32): Color {

let tempColor: Color = Color.black;
switch(whichColour){
case 0 : tempColor=Color.black; break;
case 1 : tempColor=Color.white; break;
case 2 : tempColor=Color.yellow; break;
case 3 : tempColor=Color.cyan; break;
case 4 : tempColor=Color.green; break;
case 5 : tempColor=Color.magenta; break;
case 6 : tempColor=Color.red; break;
case 7 : tempColor=Color.blue; break;
}
return tempColor;

  }
}

export class SpecialData {
  constructor() {


  }
  gameOverData(specialType: i32): string {

let holder: string = "";
switch(specialType){
case 112 : holder = "1111111111111111011100100100111010001010010100011010101001010101010010100101001000010010010010000010001001000100001010100101010000101010010101000010101001010100001010100101010000101010010101000010101001010100001010100101010000101010010101000010101001010100"; break;
case 102 : holder = "0010101011000000001101010100000000111111110000000000100100000000000010010000000000011111100000000001000010000000000100001000000000010001100000000010001001000000001000001011100001011001001001000100010001000010010001000000001001000100000000101111111111111111"; break;
case 108 : holder = "0010101011000000001101010100000000101010110000000011010101000000001010101100000000110101010000000010101011000000001101010100000000101010110000000011010101000000001010101100000000110101010000000010101011000000001101010100000000101010110000000011010101000000"; break;
}
return holder;

  }
  swordFishData(specialType: i32): string {

let holder: string = "";
switch(specialType){
case 0 : holder = "0000001000000101000111110111001111110010000111111111111100111111"; break;
case 1 : holder = "1010000001000011111001001111111111111000001111111110010011000011"; break;
case 2 : holder = "0000000000000001001110010110111101010001011111110011100100000001"; break;
case 3 : holder = "0000000000000000111111000000001000000001111111101111110000000000"; break;
}
return holder;

  }
  ScrolleyText(specialType: i32): string {

let holder: string = "";
switch(specialType){
case 98 : holder = ". . . . . . . . . . . MANIC MINER . . ÷ BUG-BYTE ltd. 1983 . . By Matthew Smith . . . Q to P = Left & Right . . Bottom row = Jump . . A to G = Pause . . H to L = Tune On/Off . . . Guide Miner Willy through 20 lethal caverns . . . . . . ."; break;
case 115 : holder = ". . . . . .Written by Matthew Smith ÷83 SOFTWARE PROJECTS Ltd. . .Guide Miner Willy through 20 lethal caverns. . .Q,E,T,UorO=left. . .W,R,Y,IorP=right. . .SHIFT-SPACE =Jump. . .A pause. . .Bonus Life for each 10000 points. . . . . . . . . . "; break;
}
return holder;

  }
  grabTitleMid16(specialType: i32): string {

let holder: string = "";
switch(specialType){
case 0 : holder = "6666666666666666666666666666666666666666666666116666666666666116666666666666166166666666666616616666666666666116666666666666666666666666666666666666666661666661666666661666661666666666166611666666666661116666111111116666611166666666666666666666666666666666"; break;
case 1 : holder = "6666666666666666666666666666666611111111666111166666611166111166166616116116116616616611116611666616661116661166616666116666116616666661666611666666666666661166666666666666116666666666666111166666666666666666111111111111111166666666666666666666666666666666"; break;
case 2 : holder = "6666666666666666666666666666666666666166666611166666111666666111666611166666611166611611666661166661661166666116661166611666611666111111166661166116666611666116616666661166611611166661111611116666666666666666111111111111111166666666666666666666666666666666"; break;
case 3 : holder = "6666666666666666666666666666666666661111611116666666611666116666166661166611666111666116661166116116611666116611661161166611661166611116661166116666111666116661666661166611666666666616611116666666666666666666111111111111111166666666666666666666666666666666"; break;
case 4 : holder = "6666666666666666666666666666666666111616666666661166611666666666166666116666666616666666666666666666666666666666666666666666666616666666666666661666666166666666116661166666666666111666666666666666666666666666111111111111111166666666666666666666666666666666"; break;
case 5 : holder = "6666666666666666666666666666666666666111111116666666166666111666666166666616116666616666661611666661661166166116666611666616611166666666661666166666666666166666666666666616666666666666611166666666666666666666111111111111111166666666666666666666666666666666"; break;
case 6 : holder = "6666666666666666666666666666666666111611116111666111666116661116611166611666111116116661166611611611666116661166661166611666116666116661166611666611666116661166661166611666116661111611116111166666666666666666111111111111111166666666666666666666666666666666"; break;
case 7 : holder = "6666666666666666666666666666666666611116111111116666116661166661666611666116666616661166611666161166116661111116611611666116661666111166611666666661116661166666666611666116666166666166111111116666666666666666111111111111111166666666666666666666666666666666"; break;
case 8 : holder = "6666666666666666666666666666666616611111111166661666116666111666616611666661166666661166666116666666111111116666666611661166666666661166611666666166116666116666166611666661166616611116666611166666666666666111111111111111666666666666666666666666666666666666"; break;
case 9 : holder = "6666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666661166666666666666111666666666666666166666666666666166666666666661166666666666666666111111111666666666666666666666666666666666666"; break;
case 10 : holder = "6666666666666666666666666666666666666666666666606666666666666606666666666666666066666666666666666666666600000000666666666666666666666666266626226666666622622662666666662626266266666666266626626666666626662622666666666666666666666666666666666666666666666666"; break;
case 11 : holder = "6666666666666666666666666666666600000000066606666666606666606066006660666606660666066066660000060066606666066606666666666666666626266626222226226622662626666626662626262226662266266226266666262626662622222626666666666666666666666666666666666666666666666666"; break;
case 12 : holder = "6666666666666666666666666666666600006600006600060666060666066066000066000066606606066606066660660660060660060006666666666666666622666666266626226626666626662662226666662626266226666666262626626226666662626622666666666666666666666666666666666666666666666666"; break;
case 13 : holder = "6666666666666666666666666666666606660660000000000066060666666666060606066006666606600606660666660666066000666666666666666666666626266666266626666626666626666262662666662666662666266666266666262622222622222626666666666666666666666666666666666666666666666666"; break;
case 14 : holder = "6666666666666666666666666666666606666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666626666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666"; break;
case 15 : case 16 : case 17 :
case 18 : holder = "6666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666"; break;
case 19 : holder = "0000006600000066000000060000000600666006006660060000000600000006000000660000006600666666006006660066666600660066006666660066600666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666"; break;
case 20 : holder = "0000000660000066000000060000000600666666006666060000666600000666000066666600000600666666066660060000000600000006000000066000006666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666"; break;
case 21 : holder = "6000006666666666000000066666666600666606666666660000066666666666660000066666666606666006666666660000000666666666600000666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666"; break;
case 22 : holder = "2222222622666226222222262226622622666666222262262222666622226226222266662262222622666666226222262222222622662226222222262266622666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666"; break;
case 23 : holder = "2222222622222226222222262222222666226666226666666622666622226666662266662222666666226666226666666622666622222226662266662222222666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666"; break;
case 24 : holder = "2222226666666666222222266666666622666226666666662222222666666666222222666666666622622666666666662266226666666666226662266666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666"; break;
case 25 : holder = "0000000660000066000000060000000666006666006660066600666600666006660066660066600666006666006660066600666600000006660066666000006666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666"; break;
case 26 : holder = "6666666660000066666666660000000666666666006666066666666600000666666666666600000666666666066660066666666600000006666666666000006666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666"; break;
case 27 : holder = "0000000666606666000000066600066666006666600600666600666600666006660066660066600666006666000000066600666600000006660066660066600666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666"; break;
case 28 : holder = "0000006600000006000000060000000600666006660066660000000666006666000000666600666600600666660066660066006666006666006660066600666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666"; break;
case 29 : case 30 :
case 31 : holder = "6666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666"; break;
case 32 : case 34 : case 39 : case 44 :
case 46 : holder = "1111100000111000111110000011100011111000001110001111100000111000111110000011100011111000001110001111100000111000111110000011100011111110111111101111111011111110111111101111111011111110111111101111111011111110111111101111111011111110111111101111111011111110"; break;
case 33 : case 38 : case 43 :
case 45 : holder = "0011100000111110001110000011111000111000001111100011100000111110001110000011111000111000001111100011100000111110001110000011111011111110111111101111111011111110111111101111111011111110111111101111111011111110111111101111111011111110111111101111111011111110"; break;
case 35 : case 37 : case 40 :
case 42 : holder = "0011111011111000001111101111100000111110111110000011111011111000001111101111100000111110111110000011111011111000001111101111100011111110111111101111111011111110111111101111111011111110111111101111111011111110111111101111111011111110111111101111111011111110"; break;
case 36 :
case 41 : holder = "0011100000111000001110000011100000111000001110000011100000111000001110000011100000111000001110000011100000111000001110000011100011111110111111101111111011111110111111101111111011111110111111101111111011111110111111101111111011111110111111101111111011111110"; break;
case 47 : holder = "0011111011111110001111101111111000111110111111100011111011111110001111101111111000111110111111100011111011111110001111101111111011111110111111101111111011111110111111101111111011111110111111101111111011111110111111101111111011111110111111101111111011111110"; break;
}
return holder;

  }
  grabTitleMid8(specialType: i32): string {

let holder: string = "";
switch(specialType){
case 0 : holder = "2222222226262626626662666662666266666666666666666666666666666666"; break;
case 1 :
case 2 :
default : holder = "6666666666666666666666666666666666666666666666666666666666666666"; break;
}
return holder;

  }
  grabTitleTop(specialType: i32): string {

let holder: string = "";
switch(specialType){
case 0 : holder = "3333343444444444333334444444444433333344444444443333333444444444333334434444444433334344444444443333343444444444334343434444444433444344444444443334344344444444333444344444444433344444444444443333343444444444333333444444444433333443444444443333334444444444"; break;
case 1 : holder = "4444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444446444466444664444444444444444444444444444444444444444444444444444466664444446444444646644446644444446464644664444444464644466"; break;
case 2 : holder = "4444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444446644444444664444646444444444444466444444444444444444444444444444"; break;
case 3 : holder = "4443333333333333444443333333333344343333333333334443333333333333444334333333333344343333333333334344343333333333444443333333333344433333333333334433433333333333434434333333333344443443333333334433433333333333443433333333333343444333333333333443343333333333"; break;
case 4 : holder = "3333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333"; break;
case 5 : holder = "3333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333"; break;
case 6 : holder = "3333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333111113333333331111111133333331111111111333331111333111311333111311131311133331311111311113333311111311111"; break;
case 7 : holder = "3333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333331311333333333333113113333333333311131333333333331113113333333333"; break;
case 8 : holder = "3333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333"; break;
case 9 : holder = "3333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333"; break;
case 10 : holder = "3333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333"; break;
case 11 : holder = "3333333262222226333333222622226233333222226226223333222222266222333222222226622233222222226226223222222226222262222222226222222611111111000000001111111100000000111111110111111011111111011111101111111101111110111111110111111011111111011111101111111100000000"; break;
case 12 : holder = "6222222623333333262222622233333322622622222333332226622222223333222662222222233322622622222222332622226222222223622222262222222200000000111111110000000011111111011111101111111101111110111111110111111011111111011111101111111101111110111111110000000011111111"; break;
case 13 : holder = "3333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333"; break;
case 14 : holder = "3333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333336663333333333333633333333333333363333333333333336333333333333333633333333333333363333333333333336333333333333333633"; break;
case 141: holder = "3333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333336663333333333333633333333333333363333333333333336333333333333333633333333333333363333333333333333333333333333333633"; break;
case 15 : holder = "3333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333366666666666333333333333333633333333663333363333333333333336333333333333333633333333333333363333333333333336333333333333333633333"; break;
case 16 : holder = "3333334444444444333334344444444433333434444444443334344444444444333444344444444433344444444444443333434344444444333334444444444433333333444444443333333334444444333333333344444333333333333434333333333333333333333333333333333333333333333333333333333333333333"; break;
case 17 : holder = "4444444462626266444444446262626244444444266262664444444426266626444444442626262644444444262626264444444426262626444444442626662643344444266262663333444462626262333334446262626233333343626262663333333326626626333333332666262633333333262626263333333326262626"; break;
case 18 : holder = "4444444444444444444444444444444444444444443433334444444444444333444444444433333344444444433333334444444433333333444444443333333344443344333333334444343333333333443333333333333344333333333333324333333333333332333333333333332233333333333333223333333333333222"; break;
case 19 : holder = "3333333333333333333333333333333333333333333333333333333333333333333333333333333333333332233333333333322223333333333222222233333333222222223333333222222222233333222222222223333322222222222233332222222222223333222222222222233322222222222223332222222222222233"; break;
case 20 : holder = "3333322222233333322222222222222332222222222222233222222222222223332222222222223333222222222222333322222222222233332222222222223333322222222223333332222222222333333222222222233333322222222223333333222222223333333322222222333333332222222233333333222222223333"; break;
case 21 : holder = "3333333333333333333333333333333333333333333333333333333333333333333333333333333333333332233333333333333222233333333333222222233333333322222222333333322222222223333332222222222233332222222222223333222222222222333222222222222233322222222222223322222222222222"; break;
case 22 : holder = "3333111111311111333311111113111133311111111111113331111111111111333311133111111133331111131111113333311111311111333333111333111133333333333333333333333333333333333333333333333323333333333333332333333333333333223333333333333322333333333333332223333333333333"; break;
case 23 : holder = "1131113333333333311113333333333313313111133333331113111131311133111311131131111311131113113111131133111131131111133331111311111133333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333"; break;
case 24 : holder = "3333333333333333333333333333333333333333322332323111333323333232111113333223322311111333322332233111133332233223111133333223322333333333334334333333333333433433333333333343334333333333343333433333333334333343333333333343343333333333334333433444444343433443"; break;
case 25 : holder = "3333333333333333333333333333333335553553323232235335355532323233355335533223322335533553322332233553355332233223355335533223322334333343343333433433334334333433343333433433343334333433334333433343343334333343343333433343343334333343343334334444344343433443"; break;
case 26 : holder = "3333333333333333333333333333333353333553323232233553533332233222355335533223322335533553322332233553355332233223355335533223322333433433343334333343334334333343334334333433334333433433334333433433334334333433334334333343343333433343343333434444344343433443"; break;
case 27 : holder = "1111111100000000111111110111111011111111011111101111111101111110111111110111111011111111011111101111111100000000111111110000000011111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111"; break;
case 28 : holder = "0000000011111111011111101111111101111110111111110111111011111111011111101111111101111110111111110000000011111111000000001111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111"; break;
case 29 : holder = "3313331333133313311131113111311131113111311131111111111111111111111111111111111131113111311131113111311131113111311131113111311131113111311131113111311131113111311131113111311131113111311131113111311131113111311131113111311131113111311131113111311131113111"; break;
case 30 : holder = "3313331333336333311131113333633631113111333363361111111133666666111111113666666631113111666666663111311166666666311131116666666631113111333333333111311133003330311131113300330331113111330030333111311133000000311131113300333331113111330033333111311133003333"; break;
case 31 : holder = "6663333333363333333633333336333336363333333633336666666666666633666666666666666366666666666666666666666666666666666666666666666666666666333333336666666603330033666666663033003366666666330300336666666600000033666666663333003333666633333300333333333333330033"; break;
case 32 : holder = "3333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333433333333333344443333333333444444"; break;
case 33 : holder = "3333333326662626333333336262662633333333626266623333333326626262333333332626626233333333262626623333333326262626333333332666262633333333626626263333333362626626333334436262662633334444626266623444444426662662444444442626262644444444262626264444444462662626"; break;
case 34 : holder = "3333333333333222333333333333333233333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333333332223333334433333222222244444333322222224444443332222222444444332222222244444443222222224444444422222222"; break;
case 35 : holder = "2222222222222233222222222222222332222222222222233332222222222222333332222222222233333332222222233333333332222233333333333332233333333333333333323333333333333322333333333333332222223333333332222222222233333222222222222233322222222222223322222222222222332222"; break;
case 36 : holder = "3333322222233333333332222223333333333333333333333333333333333333333333222233333333322222222223333222222222222223222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222"; break;
case 37 : holder = "3322222222222222322222222222222232222222222222232222222222222333222222222223333332222222233333333322222333333333333223333333333323333333333333332233333333333333223333333333333322233333333322222223333322222222222333222222222222223322222222222222332222222222"; break;
case 38 : holder = "2223333333333333233333333333333333333333333333333333333333333333333333333333333333333333333333333333333333334444333333334444444433333333111444443333222311114444222222231111144422222223111114442222222311111144222222221111111422222222111111142222222211111111"; break;
case 39 : holder = "3333333333333333333333333333444433333333444444443333444444444444334444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444"; break;
case 40 : holder = "4444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444"; break;
case 41 : holder = "4444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444000000004444444400000000444444440000000044444444000000004444444400000000444444440000000044444444000000004444444400000000"; break;
case 42 : holder = "4444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444400000000444444440000000044444444000000004444444400000000444444440000000044444444000000004444444400000000444444440000000044444444"; break;
case 43 : holder = "4444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444400000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000"; break;
case 44 : holder = "4444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444400000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000"; break;
case 45 : holder = "4444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444400000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000"; break;
case 46 : holder = "4444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444400000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000"; break;
case 47 : holder = "4444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444400000000444444440000000044444444000000004444444400000000444444440000000044444444000000004444444400000000444444440000000044444444"; break;
case 48 : holder = "7777777444444444777774444444444477774444444444447777444444444444774444444444444444444444444444444444444444444444444444444444444444444442442442444444444244244244444444244442442244244442442244444222424444424442222224444442444444444442442444442222224424222242"; break;
case 49 : holder = "4444444224222442444444224442444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444244244422444444244442444242424444442442424244442244444242422224424442442422224244422444224442442444442222222424222244"; break;
case 50 : holder = "2444444444774444444444444477444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444442444444444244244242444244224444424444224224444442244222442424444242444244244442442444424222444244224422442444442222224224222224"; break;
case 51 : holder = "7777777777777777477777777777777744777777777777774447777447777777444444444447777744444444444477774444444444444777444444444444444742444444444244244424424444224442442444424422424424424442442444444444442442444224444242424244422444224442442444442244242222422222"; break;
case 52 : holder = "7777722222777777777777722222777777777222222777777777772222227777777777722777777777772222227777777777772222227777777777722277777742444444444444424424444444244444424244444422444244224244424244424442244244424424442244424424422444444424444244442224242222442222"; break;
case 53 : holder = "7777777777777777777777777777774477777777777744447777777774444444777777744444444477774444444444447774444444444444744444444444444444244424424444444244442444424444442444424242444424424444442442444444442442442442444242424244442442444424444244442244224222242222"; break;
case 54 : holder = "4444777711111111444444471111111144444444441111114444444444444411444444444444444444444444444444444444444444444444444444444444444444424442424444424422424444244442442242224224444244224442424242444442442444444224444244224442424244424424424444442244222224222222"; break;
case 55 : holder = "4444444444444444444444444444444444444444444444444444444444444444224444424444444444222224444444444444444444444444444444444444444444444424444244444444442244424424424244444424244442244442442444444222424444244244444444224424424444424444424444242222222422442242"; break;
case 56 : holder = "4444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444244244444244444444442444424422444244244444442244224244424244424422424442244442442242444242444242444444444244442422224422442224"; break;
case 57 : holder = "4444444400000000444444440000000044444444000000004444444400000000444444440000000044444444000000004444444400000000444444440000000044244442000000004244444400000000424442240000000024424444000000004424444200000000424244420000000042444424000000002422224200000000"; break;
case 58 : holder = "0000000044444444000000004444444400000000444444440000000044444444000000004444444400000000444444440000000044444444000000004444444400000000444244440000000042444424000000004424424400000000244444220000000044244442000000004242444200000000244444240000000022422422"; break;
case 59 : holder = "0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000"; break;
case 60 : holder = "0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000"; break;
case 61 : holder = "0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000"; break;
case 62 : holder = "0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000"; break;
case 63 : holder = "0000000044444444000000004444444400000000444444440000000044444444000000004444444400000000444444440000000044444444000000004444444400000000442444420000000044224442000000004424422200000000422244220000000042444422000000004424424400000000424444440000000024222242"; break;
}
return holder;

  }
}