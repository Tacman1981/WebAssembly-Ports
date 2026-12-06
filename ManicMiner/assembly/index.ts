import {
  Color, Image, Graphics, createImage,
  AUDIO_DEATHSCENE, AUDIO_DIE, AUDIO_FALLING, AUDIO_INGAMETUNE,
  AUDIO_JUMP, AUDIO_OXYGEN, AUDIO_TITLETUNE, AUDIO_WINGAME, AUDIO_SQUISH,
  AudioClip, audioPlay
} from "./gfx";

import {
  systemInfo, DataControl, PropsControl, ActorControl, LevelControl,
  StageControl, SpecialControl, DrawGame, Level, Willy, Baddies,
  Stage, Props, Special, Cheats, ActorCollision, LevelCollision
} from "./game";

const FLASH_NEXT_NONE: i32 = 0;
const FLASH_NEXT_PREVIEW: i32 = 1;
const FLASH_NEXT_RESPAWN: i32 = 2;
const FLASH_NEXT_LEVEL_COMPLETE: i32 = 3;

const SUB_NORMAL: i32 = 0;
const SUB_FLASH: i32 = 1;
const SUB_OXYGEN_COUNTDOWN: i32 = 2;
const SUB_GAME_WON: i32 = 3;
const SUB_GAMEOVER_SQUASH: i32 = 4;
const SUB_GAMEOVER_MSG: i32 = 5;

class ManicMinerApp {
  gameInfo: systemInfo;
  propsControl: PropsControl;
  actorControl: ActorControl;
  levelControl: LevelControl;
  stageControl: StageControl;
  specialControl: SpecialControl;

  drawGame: DrawGame = new DrawGame();
  level: Level;
  willy: Willy;
  baddies: Baddies;
  stage: Stage;
  props: Props;
  special: Special;
  cheats: Cheats;

  actorCollision: ActorCollision = new ActorCollision();
  levelCollision: LevelCollision = new LevelCollision();

  deathscene: AudioClip = new AudioClip(AUDIO_DEATHSCENE);
  die: AudioClip = new AudioClip(AUDIO_DIE);
  falling: AudioClip = new AudioClip(AUDIO_FALLING);
  ingametune: AudioClip = new AudioClip(AUDIO_INGAMETUNE);
  jump: AudioClip = new AudioClip(AUDIO_JUMP);
  oxygen: AudioClip = new AudioClip(AUDIO_OXYGEN);
  titletune: AudioClip = new AudioClip(AUDIO_TITLETUNE);
  wingame: AudioClip = new AudioClip(AUDIO_WINGAME);

  offscreenImage: Image;
  bufferStore: Graphics;

  timeToWait: i32 = 77;
  timerCount: i32 = 0;
  fallSound: bool = false;
  jumpSound: bool = false;
  gameState: string = "InitGame";

  // Non-blocking state machine fields
  subState: i32 = SUB_NORMAL;
  waitAccumMs: f64 = 0;
  nextStepDelayMs: f64 = 50;

  // Flash state
  flashC2: i32 = 0;
  flashC3: i32 = 0;
  flashInkStart: i32 = 0;
  flashNextAction: i32 = FLASH_NEXT_NONE;

  // Game Over state
  gameOverPosY: i32 = 0;
  gameOverMsgCounter: i32 = 0;
  gameOverMsgColour: Color = Color.black;

  // Pause tracking
  wasPaused: bool = false;

  constructor() {
    let gi = new systemInfo();
    let pc = new PropsControl();
    let ac = new ActorControl();
    let lc = new LevelControl();
    let stc = new StageControl();
    let spc = new SpecialControl();

    this.gameInfo = gi;
    this.propsControl = pc;
    this.actorControl = ac;
    this.levelControl = lc;
    this.stageControl = stc;
    this.specialControl = spc;

    let lvl = new Level(lc, spc);
    this.level = lvl;
    this.willy = new Willy(lvl, ac, lc);
    this.baddies = new Baddies(lvl, ac, lc);
    this.stage = new Stage(lvl, lc, stc);
    this.props = new Props(lvl, lc, pc);
    let sp = new Special(spc, lvl);
    this.special = sp;
    this.cheats = new Cheats(spc);

    let img = createImage(systemInfo.ScreenWidth, systemInfo.ScreenHeight);
    this.offscreenImage = img;
    this.bufferStore = img.getGraphics();
    Level.gameDev = "Bug-Byte";
    gi.setTime();
    sp.loadingScreenInit();
  }

  tick(dtMs: f64): void {
    this.waitAccumMs += dtMs;
    if (this.waitAccumMs < this.nextStepDelayMs) {
      return;
    }
    this.waitAccumMs -= this.nextStepDelayMs;
    if (this.waitAccumMs > this.nextStepDelayMs * 2.0) {
      this.waitAccumMs = 0;
    }

    if (this.subState == SUB_FLASH) {
      this.stepFlash();
      return;
    }
    if (this.subState == SUB_OXYGEN_COUNTDOWN) {
      this.stepOxygenCountdown();
      return;
    }
    if (this.subState == SUB_GAME_WON) {
      this.wingame.stop();
      this.startFlash(4, 4, FLASH_NEXT_LEVEL_COMPLETE);
      return;
    }
    if (this.subState == SUB_GAMEOVER_SQUASH) {
      this.stepGameOverSquash();
      return;
    }
    if (this.subState == SUB_GAMEOVER_MSG) {
      this.stepGameOverMsg();
      return;
    }

    let pChar = this.special.programState.charCodeAt(0);
    if (pChar == 76) { // 'L' Loading
      this.bufferStore = this.special.loadingScreen(this.bufferStore, this.drawGame);
      this.nextStepDelayMs = 50;
      if (this.special.programState.charCodeAt(0) == 84) { // transitioned to TitleScreen?
        this.titleScreenInit();
      }
    } else if (pChar == 84) { // 'T' TitleScreen
      this.stepTitleScreen();
    } else if (pChar == 71) { // 'G' GameOver
      this.startGameOver();
    } else { // 'P' PlayTheGame
      this.stepPlayGame();
    }
  }

  titleScreenInit(): void {
    this.special.programState = "TitleScreen";
    this.special.titleState = "IntroMusic";
    this.special.globalCounter = 0;
    this.special.willyCounter = 0;
    this.special.scrolleyText = "";
    this.ingametune.stop();
    this.titletune.play();
    this.nextStepDelayMs = 10;
  }

  stepTitleScreen(): void {
    let tChar = this.special.titleState.charCodeAt(0);
    if (tChar == 73) { // 'I' IntroMusic
      this.bufferStore = this.special.titleScreenBackground(this.bufferStore, this.drawGame, this.willy);
      this.bufferStore = this.special.titleScreenIntroMusic(this.bufferStore, this.drawGame);
      this.nextStepDelayMs = 290;
    } else if (tChar == 83) { // 'S' Scrolley
      this.bufferStore = this.special.titleScreenBackground(this.bufferStore, this.drawGame, this.willy);
      this.special.titleScreenScrolleyText(this.specialControl);
      this.nextStepDelayMs = f64(this.timeToWait);
    } else if (tChar == 80) { // 'P' Preview
      let sub = this.special.titleState.charCodeAt(7);
      if (sub == 73) { // 'I' PreviewInit
        this.playGameInit();
        this.titleScreenPreviewControl();
        this.ingametune.loop();
        this.nextStepDelayMs = f64(this.timeToWait);
      } else if (sub == 80) { // 'P' PreviewPlay
        this.playLevelMoveBaddies();
        this.playLevelUpdate();
        this.bufferStore = this.drawGame.drawPlay(
          this.bufferStore, this.level, this.stage, this.props,
          this.willy, this.baddies, this.propsControl, this.specialControl,
          this.special, this.cheats
        );
        this.nextStepDelayMs = f64(this.timeToWait);
        if (this.special.globalCounter >= 68) {
          this.special.titleState = "PreviewConclude";
        }
        this.special.globalCounter++;
      } else if (sub == 67) { // 'C' PreviewConclude
        this.ingametune.stop();
        this.startFlash(4, 4, FLASH_NEXT_PREVIEW);
      }
    }
  }

  titleScreenPreviewControl(): void {
    this.special.globalCounter = 0;
    this.special.programState = "TitleScreen";
    this.special.titleState = "PreviewPlay";
    this.willy.posXY[1] = systemInfo.ScreenHeight + 255;
    if (Level.gameDev == "Bug-Byte") {
      this.level.score = this.level.currentLevel == 20 ? 200 : 100;
    }
  }

  startFlash(paperStart: i32, inkStart: i32, nextAction: i32): void {
    DataControl.colourLock = true;
    DataControl.paper = Color.magenta;
    DataControl.ink = Color.magenta;
    this.flashC2 = paperStart;
    this.flashC3 = inkStart;
    this.flashInkStart = inkStart;
    this.flashNextAction = nextAction;
    this.subState = SUB_FLASH;
    this.nextStepDelayMs = 16;
  }

  stepFlash(): void {
    if (this.flashC2 >= 8) {
      DataControl.colourLock = false;
      this.subState = SUB_NORMAL;
      if (this.flashNextAction == FLASH_NEXT_PREVIEW) {
        this.level.nextLevel();
        this.playLevelInit();
        this.titleScreenPreviewControl();
        this.ingametune.loop();
      } else if (this.flashNextAction == FLASH_NEXT_RESPAWN) {
        this.playLevelInit();
        this.willy.hasHit = false;
        this.willy.updateCounter = 1;
      } else if (this.flashNextAction == FLASH_NEXT_LEVEL_COMPLETE) {
        this.oxygen.loop();
        this.subState = SUB_OXYGEN_COUNTDOWN;
        this.nextStepDelayMs = 16;
      }
      return;
    }

    this.stage.backgroundColour = DataControl.paper;
    this.stage.flashDataSetup(this.stageControl, DataControl.paper, DataControl.ink);
    this.props.flashDataSetup(this.propsControl, DataControl.paper, DataControl.ink, this.level.currentLevel);
    this.bufferStore = this.drawGame.drawFlash(
      this.bufferStore, this.level, this.stage, this.props,
      this.willy, this.baddies, this.flashC3, this.special
    );

    DataControl.ink = this.gameInfo.nextColour(DataControl.ink);
    this.flashC3++;
    if (this.flashC3 >= 7) {
      this.flashC3 = this.flashInkStart;
      DataControl.ink = Color.magenta;
      DataControl.paper = this.gameInfo.nextColour(DataControl.paper);
      this.flashC2++;
    }
    this.nextStepDelayMs = 16;
  }

  stepOxygenCountdown(): void {
    if (this.level.oxygen > 0) {
      this.level.oxygencountDown();
      this.bufferStore = this.drawGame.drawScreenBase(this.bufferStore);
      this.bufferStore = this.drawGame.drawOxygenBar(this.bufferStore, this.level);
      this.bufferStore = this.drawGame.drawScore(this.bufferStore, this.level);
      this.bufferStore = this.drawGame.drawLevelTitle(this.bufferStore, this.level);
      this.nextStepDelayMs = 16;
    } else {
      this.oxygen.stop();
      this.level.nextLevel();
      this.gameState = "InitLevel";
      this.subState = SUB_NORMAL;
      this.nextStepDelayMs = 10;
    }
  }

  startGameOver(): void {
    this.specialControl.setColourLock(Color.black, Color.white);
    this.deathscene.play();
    this.gameOverPosY = 0;
    this.subState = SUB_GAMEOVER_SQUASH;
    this.nextStepDelayMs = 40;
  }

  stepGameOverSquash(): void {
    if (DataControl.paper.equals(Color.black)) {
      DataControl.paper = Color.green;
    }
    DataControl.paper = this.gameInfo.nextColour(DataControl.paper);
    let Monty = this.specialControl.grabMonty();
    Monty[2] = this.willy.animate[1][3];
    this.gameOverPosY += systemInfo.cellSize * 2;
    this.bufferStore = this.drawGame.drawGameOverScreen(this.bufferStore, Monty, this.gameOverPosY, DataControl.paper);
    if (this.gameOverPosY >= systemInfo.blockSize * 12) {
      this.deathscene.stop();
      audioPlay(AUDIO_SQUISH);
      DataControl.colourLock = false;
      this.gameOverMsgCounter = 0;
      this.gameOverMsgColour = Color.black;
      this.subState = SUB_GAMEOVER_MSG;
      this.nextStepDelayMs = 28;
    } else {
      this.nextStepDelayMs = 40;
    }
  }

  stepGameOverMsg(): void {
    if (this.gameOverMsgCounter < 148) {
      this.bufferStore = this.drawGame.drawGameOverText(this.bufferStore, this.gameOverMsgColour);
      this.gameOverMsgColour = this.gameInfo.nextColour(this.gameOverMsgColour);
      this.gameOverMsgCounter++;
      this.nextStepDelayMs = 28;
    } else {
      this.level.updateHighScore();
      this.subState = SUB_NORMAL;
      this.titleScreenInit();
    }
  }

  stepPlayGame(): void {
    let gChar = this.gameState.charCodeAt(0);
    if (gChar == 73) { // 'I' InitGame / InitLevel
      this.playLevelInit();
      this.nextStepDelayMs = f64(this.timeToWait);
    } else if (gChar == 80) { // 'P' PlayLevel
      if (this.level.gamePaused) {
        if (!this.wasPaused) {
          this.wasPaused = true;
          if (this.level.musicOn) this.ingametune.stop();
          this.falling.stop();
          this.jump.stop();
        }
        this.nextStepDelayMs = 50;
        return;
      }
      if (this.wasPaused) {
        this.wasPaused = false;
        if (this.level.musicOn) this.ingametune.loop();
        if (this.willy.isFalling) this.falling.loop();
        if (this.willy.moveArray[0][0]) this.jump.play();
      }
      this.playLevel();
    } else if (gChar == 67) { // 'C' ConcludeLevel
      this.ingametune.stop();
      this.falling.stop();
      this.jump.stop();
      if (this.level.currentLevel == 20 && !this.cheats.cheatsOn) {
        this.level.gameWon = true;
        this.willy.posCounter = 2;
        this.willy.updateImage();
        this.willy.posXY[0] = systemInfo.blockSize * 19;
        this.willy.posXY[1] = systemInfo.blockSize * 2;
        this.bufferStore = this.drawGame.drawPlay(
          this.bufferStore, this.level, this.stage, this.props,
          this.willy, this.baddies, this.propsControl, this.specialControl,
          this.special, this.cheats
        );
        if (this.level.musicOn) this.ingametune.stop();
        this.wingame.loop();
        this.subState = SUB_GAME_WON;
        this.nextStepDelayMs = 6000;
      } else {
        this.startFlash(4, 4, FLASH_NEXT_LEVEL_COMPLETE);
      }
    }
  }

  playLevel(): void {
    this.playLevelMoveActors();
    if (this.playLevelResolveHit()) {
      return;
    }
    this.playLevelUpdate();
    this.playSoundCheck();
    this.bufferStore = this.drawGame.drawPlay(
      this.bufferStore, this.level, this.stage, this.props,
      this.willy, this.baddies, this.propsControl, this.specialControl,
      this.special, this.cheats
    );
    this.nextStepDelayMs = f64(this.timeToWait);
  }

  playLevelMoveActors(): void {
    this.playLevelMoveBaddies();
    this.playLevelMoveWilly();
  }

  playLevelMoveBaddies(): void {
    if (!this.willy.hasHit) { this.baddies.movement(1, this.level, this.stage, this.props); }
    if (!this.willy.hasHit) { this.willy.hasHit = this.actorCollision.ActorHit(this.willy, this.baddies); }
    if (!this.willy.hasHit) { this.baddies.movement(2, this.level, this.stage, this.props); }
    if (!this.willy.hasHit) { this.willy.hasHit = this.actorCollision.ActorHit(this.willy, this.baddies); }
    if (!this.willy.hasHit) {
      this.baddies.movement(3, this.level, this.stage, this.props);
      if (this.level.currentLevel != 14) { this.baddies.upDateBaddiesImage(); }
    }
    if (!this.willy.hasHit) { this.willy.hasHit = this.actorCollision.ActorHit(this.willy, this.baddies); }
  }

  playLevelMoveWilly(): void {
    if (!this.willy.hasHit) { this.willy.willyMove(); }
    if (!this.willy.hasHit) { this.willy.hasHit = this.actorCollision.ActorHit(this.willy, this.baddies); }
    if (!this.willy.hasHit) { this.levelCollision.levelHit(this.willy, 1, this.stage, this.props, this.level); }
    if (!this.willy.hasHit) { this.willy.willyMove(); }
    if (!this.willy.hasHit) { this.willy.hasHit = this.actorCollision.ActorHit(this.willy, this.baddies); }
    if (!this.willy.hasHit) { this.levelCollision.levelHit(this.willy, 2, this.stage, this.props, this.level); }
  }

  playLevelUpdate(): void {
    if (Level.gameDev == "Bug-Byte") {
      this.willy.animateLives(this.timerCount);
    } else {
      if (this.level.score > 0 && (this.level.score % 10000 == 0)) {
        this.willy.lives += 1;
        this.level.score += 100;
      }
    }
    this.timerCount = this.level.oxygenUpdate(this.timerCount);
    if (this.level.oxygen <= 0) { this.willy.hasHit = true; }
    this.stage.moveConveyer();
    this.cheatLevelChange();
    if (this.level.levelComplete) { this.gameState = "ConcludeLevel"; }
  }

  cheatLevelChange(): void {
    if (this.cheats.cheatLevel != 0) {
      this.level.currentLevel = this.cheats.cheatLevel;
      this.playLevelInit();
      this.cheats.cheatLevel = 0;
    }
  }

  playSoundCheck(): void {
    if (!this.willy.isFalling) { this.fallSound = true; this.falling.stop(); }
    if (this.willy.isFalling && this.fallSound) { this.falling.loop(); this.fallSound = false; }
    if (!this.willy.moveArray[0][0]) { this.jumpSound = true; this.jump.stop(); }
    if (this.willy.moveArray[0][0] && this.jumpSound) { this.jump.play(); this.jumpSound = false; }
  }

  playLevelResolveHit(): bool {
    if (this.willy.hasHit) {
      this.jump.stop();
      this.falling.stop();
      this.die.play();
      if (this.level.musicOn) { this.ingametune.stop(); }
      if (this.willy.lives > 0) {
        this.willy.lives--;
        this.startFlash(7, 3, FLASH_NEXT_RESPAWN);
        return true;
      } else {
        this.special.programState = "GameOver";
        return true;
      }
    }
    return false;
  }

  playLevelInit(): void {
    this.level.initLevel(this.levelControl);
    this.props.initProps(this.level, this.levelControl, this.propsControl);
    this.stage.initStage(this.level, this.levelControl, this.stageControl);
    this.willy.initPos(this.level, this.levelControl);
    this.baddies.grabBaddies(this.level, this.actorControl, this.levelControl);
    this.gameState = "PlayLevel";
    if (this.level.musicOn) { this.ingametune.loop(); }
  }

  playGameInit(): void {
    let tempHighScore = this.level.highscore;
    this.level = new Level(this.levelControl, this.specialControl);
    this.willy = new Willy(this.level, this.actorControl, this.levelControl);
    this.baddies = new Baddies(this.level, this.actorControl, this.levelControl);
    this.props = new Props(this.level, this.levelControl, this.propsControl);
    this.stage = new Stage(this.level, this.levelControl, this.stageControl);
    this.level.highscore = tempHighScore;
    this.special.programState = "PlayTheGame";
    this.gameState = "InitLevel";
    this.gameInfo.setTime();
    this.titletune.stop();
  }

  keyDown(holder: i32, keyChar: i32): void {
    let p = this.special.programState.charCodeAt(0);
    if (p != 76 && p != 84) {
      this.keyPressedPlayTheGame(holder);
      this.cheats.checkCheatsOn(keyChar);
    }
  }

  keyUp(holder: i32, keyChar: i32): void {
    let p = this.special.programState.charCodeAt(0);
    if (p == 76) { // 'L'
      this.special.titletopImage = this.specialControl.grabTitleTop(Level.gameDev);
      this.special.titlemidImage = this.specialControl.grabTitleMid();
      this.titleScreenInit();
    } else if (p == 84) { // 'T'
      this.keyReleasedTitleScreen(holder);
    } else {
      this.keyReleasedPlayTheGame(holder);
      this.cheats.checkCheatsOff(keyChar);
    }
  }

  keyPressedPlayTheGame(holder: i32): void {
    switch (holder) {
      case 17: case 16: case 18: case 44: case 46:
      case 90: case 88: case 67: case 86: case 66:
      case 78: case 77: case 47:
      case 32:
        this.willy.moveArray[0][0] = true;
        break;
      case 80: case 73: case 89: case 82: case 87:
      case 39:
        this.willy.moveArray[0][4] = true;
        break;
      case 79: case 85: case 84: case 69: case 81:
      case 37:
        this.willy.moveArray[0][3] = true;
        break;
    }
  }

  keyReleasedPlayTheGame(holder: i32): void {
    switch (holder) {
      case 80: case 73: case 89: case 82: case 87:
      case 39:
        this.willy.moveArray[0][4] = false;
        break;
      case 79: case 85: case 84: case 69: case 81:
      case 37:
        this.willy.moveArray[0][3] = false;
        break;
      case 107: case 187: // '+'
        this.timeToWait++;
        break;
      case 109: case 189: // '-'
        if (this.timeToWait > 0) this.timeToWait--;
        break;
      case 72: case 74: case 75: case 76: // H, J, K, L Music on/off
        if (this.level.musicOn) {
          this.level.musicOn = false;
          this.ingametune.stop();
        } else {
          this.level.musicOn = true;
          this.ingametune.loop();
        }
        break;
    }
    if (this.gameState == "PlayLevel") {
      this.checkPause(holder);
    }
  }

  keyReleasedTitleScreen(holder: i32): void {
    if (this.special.titleState.charCodeAt(0) == 80) { // 'P'
      if (!this.checkPause(holder)) {
        this.level.gamePaused = false;
        this.titleScreenInit();
      }
    }
    switch (holder) {
      case 107: case 187:
        this.willy.setWillyImage("bowo", 43, this.actorControl); // '+'
        break;
      case 109: case 189:
        this.willy.setWillyImage("bowo", 45, this.actorControl); // '-'
        break;
      case 32:
        Level.gameDev = Level.gameDev == "Bug-Byte" ? "Software Projects" : "Bug-Byte";
        this.special.titletopImage = this.specialControl.grabTitleTop(Level.gameDev);
        break;
      case 10: case 13: // Enter
        if (this.special.titleState.charCodeAt(0) != 80) {
          this.playGameInit();
        } else {
          this.titleScreenInit();
        }
        break;
    }
    this.ingametune.stop();
  }

  checkPause(holder: i32): bool {
    let hasPaused = false;
    switch (holder) {
      case 65: case 83: case 68: case 70: case 71: // A, S, D, F, G
        this.level.gamePaused = true;
        hasPaused = true;
        break;
      default:
        if (this.level.gamePaused) {
          this.level.gamePaused = false;
        }
        break;
    }
    return hasPaused;
  }
}

let app: ManicMinerApp | null = null;

export function init(): void {
  app = new ManicMinerApp();
}

export function destroy(): void {
  if (app !== null) {
    let a = app!;
    a.deathscene.stop();
    a.die.stop();
    a.falling.stop();
    a.ingametune.stop();
    a.jump.stop();
    a.oxygen.stop();
    a.titletune.stop();
    a.wingame.stop();
    app = null;
  }
}

export function tick(dtMs: f64): void {
  if (app !== null) {
    app!.tick(dtMs);
  }
}

export function keyDown(keyCode: i32, charCode: i32): void {
  if (app !== null) {
    app!.keyDown(keyCode, charCode);
  }
}

export function keyUp(keyCode: i32, charCode: i32): void {
  if (app !== null) {
    app!.keyUp(keyCode, charCode);
  }
}

export function getFramebufferPtr(): usize {
  if (app !== null) {
    return app!.offscreenImage.pixels.dataStart;
  }
  return 0;
}

export function getWidth(): i32 {
  return systemInfo.ScreenWidth;
}

export function getHeight(): i32 {
  return systemInfo.ScreenHeight;
}

export function getTimeToWait(): i32 {
  if (app !== null) {
    return app!.timeToWait;
  }
  return 77;
}
