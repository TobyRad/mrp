// B BUTTON: Build a Wooden Wall in front of you!
controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    // Using 'Food' kind as our custom Wall tag
    wall = sprites.create(img`
        e e e e e e e e e e e e 
        e 4 4 4 4 e e 4 4 4 4 e 
        e e e e e e e e e e e e 
        e 4 4 4 4 e e 4 4 4 4 e 
        e e e e e e e e e e e e 
        e 4 4 4 4 e e 4 4 4 4 e 
        e e e e e e e e e e e e 
        e 4 4 4 4 e e 4 4 4 4 e 
        e e e e e e e e e e e e 
        e 4 4 4 4 e e 4 4 4 4 e 
        e e e e e e e e e e e e 
        e 4 4 4 4 e e 4 4 4 4 e 
        `, SpriteKind.Food)
    // Place the wall slightly in front of where the player is looking
    wall.setPosition(player.x + lastDirectionX * 18, player.y + lastDirectionY * 18)
    // Walls break after 6 seconds
    wall.lifespan = 6000
    music.knock.play()
})
// A BUTTON: Shoot Blaster
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    bullet = sprites.createProjectileFromSprite(img`
        5 5 5 
        5 4 5 
        5 5 5 
        `, player, lastDirectionX * 200, lastDirectionY * 200)
    bullet.lifespan = 800
    music.pewPew.play()
})
// Bullet hits Enemy Bot
sprites.onOverlap(SpriteKind.Projectile, SpriteKind.Enemy, function (bullet, bot) {
    bullet.destroy()
    bot.destroy(effects.fire, 200)
    info.changeScoreBy(1)
    eliminations += 1
    music.baDing.play()
    // Victory Royale at 10 Eliminations!
    if (eliminations >= 10) {
        game.splash("VICTORY ROYALE!", "10 Eliminations!")
        game.over(true)
    }
})
// Enemy Bot touches Player
sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (player, bot) {
    bot.destroy()
    info.changeLifeBy(-20)
    scene.cameraShake(4, 200)
    music.zapped.play()
})
// Enemy Bot blocks/breaks against your Wooden Walls
sprites.onOverlap(SpriteKind.Enemy, SpriteKind.Food, function (bot, wall) {
    bot.destroy(effects.disintegrate, 100)
    wall.destroy()
})
let bot: Sprite = null
let dist = 0
let eliminations = 0
let bullet: Sprite = null
let wall: Sprite = null
let player: Sprite = null
let lastDirectionX = 0
let lastDirectionY = 0
let stormDamageTimer = 0
// --- 1. GAME VARIABLES & SETUP ---
let stormRadius = 150
let stormCenterX = 160
let stormCenterY = 120
tiles.setCurrentTilemap(tilemap`level1`)
let mapBounds = image.create(500, 500)
lastDirectionX = 1
// Brown border wall
mapBounds.drawRect(0, 0, 320, 240, 14)
scene.setBackgroundImage(mapBounds)
// --- 2. CREATE THE PLAYER ---
player = sprites.create(img`
    ........................................
    ........................................
    ........................................
    ........................................
    ........................................
    ...................ff...................
    ...................ffff.................
    ...............ffffffff.................
    ...............ff545fff.................
    ................f54544fffff.............
    ...............ff84555f4ff..............
    ..............ffffffffff................
    ...........ffffff88ff88f................
    .........ffff8fffdddff8f................
    ...........ff8ffddddfddf................
    ...........f8f..ffdddddf..........f.....
    ...........fff...88dffff.........f1.....
    ...........ff.....ff88f.........1f......
    ..................f88f88fff.f..ff.......
    ................ff888ff888f.f.f1........
    ..............fffff8ffffff8ffff.........
    ............ff88fffffff..ff8ff..........
    ............f96ff.ff88ff..f8fffff.......
    ............f99ff.f8888ff.ffff..........
    ............ffff..f88ff8f.ff8...........
    .................ff8fff8f.f.f...........
    ................ff8ff.fff...............
    ................f88f...fff..............
    ................fff....f8f..............
    ...............f8ff...ff8ffff...........
    ...............f8ff....feeeeff..........
    ............fffeeef....feeeeef..........
    ............feeeeef....fffffff..........
    ............fffffff....ffff.............
    ..............ffff......................
    ........................................
    ........................................
    ........................................
    ........................................
    ........................................
    `, SpriteKind.Player)
player.setPosition(160, 120)
player.setStayInScreen(false)
scene.cameraFollowSprite(player)
controller.moveSprite(player, 80, 80)
// Set up Player Health (Shields + HP = 100)
info.setLife(100)
info.setScore(0)
game.onShade(function () {
    let screenX = stormCenterX - scene.cameraProperty(CameraProperty.Left)
    let screenY = stormCenterY - scene.cameraProperty(CameraProperty.Top)
    screen.drawCircle(screenX, screenY, stormRadius, 10) // 10 is Purple
})
// --- 3. CONTROLS: AIMING, SHOOTING & BUILDING ---
// Track which way the player is facing so you can aim
game.onUpdate(function () {
    if (controller.dx() != 0 || controller.dy() != 0) {
        lastDirectionX = Math.sign(controller.dx())
lastDirectionY = Math.sign(controller.dy())
    }
})
// Shrink the storm and check if the player is inside it
game.onUpdateInterval(500, function () {
    if (stormRadius > 35) {
        // Slowly shrinks the safe zone
        stormRadius += 0 - 1
    }
    // Calculate distance from player to the center of the safe zone
    dist = Math.sqrt((player.x - stormCenterX) ** 2 + (player.y - stormCenterY) ** 2)
    // If outside the purple circle, take storm damage!
    if (dist > stormRadius) {
        info.changeLifeBy(-5)
        player.startEffect(effects.bubbles, 200)
    }
})
// --- 4. ENEMY BOTS & COMBAT ---
// Spawn a new enemy bot every 3 seconds
game.onUpdateInterval(3000, function () {
    bot = sprites.create(img`
        . . . . 2 2 2 2 . . . . 
        . . 2 2 2 2 2 2 2 2 . . 
        . 2 2 2 2 2 2 2 2 2 2 . 
        . 2 2 5 5 2 2 5 3 2 2 . 
        . 2 2 2 2 2 2 2 2 2 2 . 
        . . 2 2 2 2 2 2 2 2 . . 
        . . . 2 f f f f 2 . . . 
        . . 2 f f f f f f 2 . . 
        . . 2 f f f f f f 2 . . 
        . . . 2 2 2 3 3 3 . . . 
        . . . 2 2 . 3 3 2 . . . 
        . . . f f . 3 3 f . . . 
        `, SpriteKind.Enemy)
    // Spawn bots near the edges of the map
    bot.setPosition(randint(20, 300), randint(20, 220))
    // Bots chase the player
    bot.follow(player, 45)
})
