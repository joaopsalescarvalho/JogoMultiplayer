import createGame from "./game.js"
import createKeyboardListener from "./keyboard-listener.js"
import renderScreen from "./render-screen.js"

const game = createGame()
const keyboardListener = createKeyboardListener(document)

let wss = new WebSocket('ws://localhost:80')
wss.onmessage = ({data}) => {
    const typeMessages = {
        init(savedState){
            game.setStates(savedState.state)
            const playerId = savedState.playerId

            keyboardListener.registerPlayerId(playerId)
            keyboardListener.subscribe(game.movePlayer)
            keyboardListener.subscribe((action) => {
                const command = JSON.stringify(action)
                wss.send(command.toString());

            })
                
        },
        newPlayerConnected(playerConnected){
            console.log(playerConnected)
            game.addPlayer(playerConnected)
        },
        newFruitSpawn(fruit){
            console.log(fruit)
            game.addFruit(fruit)
        },
        fruitWentEated(fruit){
            game.removeFruit(fruit)
        },
        commandPlayer(command){
            const playerId = setup.playerId
            if (playerId !== command.playerId){
                game.movePlayer(command)
            }
        },
        playerDisconnected(player){
            game.removePlayer(player)
        }
    }

    const message = JSON.parse(data)
    const type = message.type
    const content = message
    const messageReceived = typeMessages[type]

    if(content && messageReceived){
        messageReceived(content)
    }

}

function randomN(){
    let n = Math.floor(Math.random() * 100);
    return n
}

const randomId = `player${randomN()}`
const setup = { 
    type: 'setup',
    playerId: randomId,
}

wss.onopen = () => {
    console.log(`player connected on Client with id:${setup.playerId}`)

    const playerId = JSON.stringify(setup)
    wss.send(playerId.toString())

    const screen = document.getElementById("screen")
    renderScreen(screen,game,requestAnimationFrame,setup.playerId)
    
}

console.log(game.state)