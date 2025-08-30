import express from "express";
import http from "http";
import createGame from "./public/game.js"
import { WebSocketServer } from  'ws'

const app = express()
const server = http.createServer(app)

app.use(express.static('public'))

const game = createGame()
game.start()

game.subscribe((action) => {
    console.log(`> Emiting ${action.type}`)
    wss.clients.forEach((client) => {  
        const command = JSON.stringify(action)
        client.send(command.toString());
    })
})

console.log(game.state)

const wss = new WebSocketServer({port: 80})

wss.on('connection',(ws) => {
    ws.on('error' , console.error)

    ws.OPEN

    ws.on('message',(data) => {
        const id = JSON.parse(data)

        const typeMessages = {
            setup(){
                const message = {
                    type: 'init',
                    state: game.state,
                    playerId: id.playerId
                };

                const state = JSON.stringify(message)
                ws.send(state.toString());

                game.addPlayer({playerId: id.playerId })
                console.log(game.state)
                
            },
            commandPlayer(command){
                command.playerId = id.playerId
                command.type = 'commandPlayer'

                game.movePlayer(command)
            }
        }
    
        const message = JSON.parse(data)
        const type = message.type
        const content = message
        const messageReceived = typeMessages[type]
    
        if(content && messageReceived){
            messageReceived(content)
        }

        ws.on('close', () => {
            game.removePlayer({playerId: id.playerId })
        })

    })

    console.log('client connected')

})

server.listen(8080,() => {
    console.log('server is running on port: 8080')
})