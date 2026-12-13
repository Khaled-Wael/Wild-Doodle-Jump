//board 
let board;
let boardWidth = 360;
let boardHeight = 576;
let context;

//doodler
let doodlerWidth = 46;
let doodlerHeight = 46;
let doodlerX = boardWidth/2 - doodlerWidth/2;
let doodlerY = boardHeight*7/8 - doodlerHeight;
let doodlerRightImg;
let doodlerLeftImg;

let doodler = {
    img : null,
    x : doodlerX,
    y : doodlerY,
    width : doodlerWidth,
    height : doodlerHeight,
}

//physics
let velocityX=0;
let velocityY=0; //doodler jump speed
let intialVelocityY = -8 //starting velocity Y
let gravity = 0.4;

//platforms
let platformArray = [];
let platformWidth = 60;
let platformHeight = 18;
let platformImg;
let brokenPlatformImg;

//sounds
let jumpSound;
let gameOverSound;

//monster
let monster = null;
let monsterWidth = 60;
let monsterHeight = 60;
let monsterImg;
let monsterSound;


let score = 0;
let maxScore = 0;
let gameOver = false;

window.onload = function(){
    board = document.getElementById("board");
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d");//used for drawing on the board

    //draw doodler
    //context.fillStyle = "green";
    //context.fillRect(doodler.x, doodler.y, doodler.width, doodler.height);

    //load the images
    doodlerRightImg = new Image();
    doodlerRightImg.src = "./doodler-right.png";
    doodler.img = doodlerRightImg;
    doodlerRightImg.onload = function(){
        context.drawImage(doodler.img, doodler.x, doodler.y, doodler.width, doodler.height);
    }

    doodlerLeftImg = new Image();
    doodlerLeftImg.src = "./doodler-left.png";

    platformImg = new Image();
    platformImg.src = "./platform.png";

    brokenPlatformImg = new Image();
    brokenPlatformImg.src = "./platform-broken.png";
    jumpSound = new Audio("./jump.mp3");
    gameOverSound = new Audio("./gameover.mp3");
    monsterImg = new Image();
    monsterImg.src = "./gorilla.png";
    monsterSound = new Audio("./monster.mp3");

    velocityY = intialVelocityY;
    placePlatforms();
    requestAnimationFrame(update);
    document.addEventListener("keydown", moveDoodler);
}

function update(){
    requestAnimationFrame(update);
    if (gameOver) {
        context.fillText("Game Over: Press 'Space' to Restart", boardWidth/7, boardHeight*7/8);
    }
    context.clearRect(0, 0, board.width, board.height);

    //doodler
    doodler.x += velocityX;
    if (doodler.x > boardWidth) {
        doodler.x = 0;
    }
    else if (doodler.x + doodler.width < 0) {
        doodler.x = boardWidth;
    }

    velocityY += gravity;
    doodler.y += velocityY;
    if (doodler.y > board.height){
        if (!gameOver) {
            gameOverSound.currentTime = 0;
            gameOverSound.play();
        }
        gameOver = true;
    }
    context.drawImage(doodler.img, doodler.x, doodler.y, doodler.width, doodler.height);
    
    //platforms
    for (let i = 0; i < platformArray.length; i++) {
        let platform = platformArray[i];
        if (velocityY < 0 && doodler.y < boardHeight*3/4){
            platform.y -= intialVelocityY; //slide platform down
        }
        if (!platform.fallen && detectCollision(doodler, platform) && velocityY >= 0) {
            if (platform.broken) {
                platform.fallen = true;
            }
            else {
                velocityY = intialVelocityY; //jump
                jumpSound.currentTime = 0;
                jumpSound.play();
            }
        }
        if (!platform.fallen) {
            context.drawImage(platform.img, platform.x, platform.y, platform.width, platform.height);
        }
    }

    //clear platforms and add new platforms
    while (platformArray.length > 0 && platformArray[0].y > boardHeight) {
        platformArray.shift(); //removes first element from the array
        newPlatform(); //replace with new platform on top
    }

    //monster 
    if (monster == null && !gameOver && Math.random() < 0.001) {
        spawnMonster();
    }
    if (monster != null) {
        monster.x += monster.velocityX;
        if (monster.x < 0 || monster.x + monster.width > boardWidth) {
            monster.velocityX *= -1; //reverse direction
        }

        monster.y += 1;
        if (velocityY < 0 && doodler.y < boardHeight*3/4) {
            monster.y -= intialVelocityY; //slide monster down
        }
        context.drawImage(monster.img, monster.x, monster.y, monster.width, monster.height);
        if (detectCollision(doodler, monster)) {
            if (!gameOver) {
                gameOverSound.currentTime = 0;
                gameOverSound.play();
            }
            gameOver = true;
        }
        if (monster.y > boardHeight) {
            monster = null; //left the screen, a new one can appear
        }
    }

    //score
    updateScore();
    context.fillStyle = "white";
    context.font = "16px sans-serif";
    context.fillText(score, 5, 20);

    if (gameOver) {
        context.fillText("Game Over: Press 'Space' to Restart", boardWidth/7, boardHeight*7/8);
    }


}

function moveDoodler(e) {
    if (e.code == "ArrowRight" || e.code == "keyD"){ //move right
        velocityX = 4;
        doodler.img = doodlerRightImg; 
    }
    else if (e.code == "ArrowLeft" || e.code == "keyA"){ //move left
        velocityX = -4;
        doodler.img = doodlerLeftImg;
    }
    else if (e.code == "Space" && gameOver) {
        //reset
        doodler = {
            img : doodlerRightImg,
            x : doodlerX,
            y : doodlerY,
            width : doodlerWidth,
            height : doodlerHeight,
        }

        velocityX = 0;
        velocityY = intialVelocityY;
        score = 0;
        maxScore = 0;
        gameOver = false;
        monster = null;
        placePlatforms();
    }
}

function placePlatforms() {
    platformArray = [];

    //starting platforms
    let platforms = {
        img : platformImg,
        x : boardWidth/2,
        y : boardHeight - 50,
        width : platformWidth,
        height : platformHeight,
        broken : false
    }

    platformArray.push(platforms);

/*     platforms = {
        img : platformImg,
        x : boardWidth/2,
        y : boardHeight - 150,
        width : platformWidth,
        height : platformHeight,
    }

    platformArray.push(platforms);
 */

    for (let i = 0; i < 6; i++) {
        let randomX = Math.floor(Math.random() * boardWidth*3/4); //(0-1) *boardwidth*3/4
        let platforms = {
            img : platformImg,
            x : randomX,
            y : boardHeight - 75*i - 150,
            width : platformWidth,
            height : platformHeight,
        }

        platformArray.push(platforms);
    }
}

function newPlatform() {
    let randomX = Math.floor(Math.random() * boardWidth*3/4); //(0-1) *boardwidth*3/4
    let isBroken = Math.random() < 0.2; //20% chance of broken platform
    let platforms = {
        img : isBroken ? brokenPlatformImg : platformImg,
        x : randomX,
        y : -platformHeight,
        width : platformWidth,
        height : platformHeight,
        broken : isBroken
    }

    platformArray.push(platforms);
}

function spawnMonster() {
    monster = {
        img : monsterImg,
        x : Math.random() * (boardWidth - monsterWidth),
        y : -monsterHeight,
        width : monsterWidth,
        height : monsterHeight,
        velocityX : 2
    }

    monsterSound.currentTime = 0;
    monsterSound.play();
}

function detectCollision(a, b) {
    return a.x < b.x + b.width && //a's top left corner doesn't reach b's top right corner
           a.x + a.width > b.x && //a's top right corner passes b's top left corner
           a.y < b.y + b.height && //a's top left corner doesn't reach b's bottom left corner
           a.y + a.height > b.y; //a's bottom left corner passes b's top left corner
}
function updateScore() {
    let points = Math.floor(50*Math.random()); //(0-1) *50 --> (0-50)
    if (velocityY < 0) { //negative going up
        maxScore += points;
        if(score < maxScore){
            score = maxScore;
        }
    }
    else if (velocityY >= 0) {
        maxScore -= points;
    }
}