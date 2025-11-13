import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    MessageBody,
    ConnectedSocket
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
    cors: {
        origin: '*', // production এ নির্দিষ্ট domain ব্যবহার করো
    },
})
export class ChatGateway {
    @WebSocketServer()
    server: Server;

    // // যখন client একটা ইভেন্ট পাঠায়
    // @SubscribeMessage('too')
    // handleMessage( @MessageBody() data: string, @ConnectedSocket() client: Socket) {
    //     console.log('Message received:', data);

    //     // সবাইকে পাঠাও
    //     this.server.emit('too', data);
    // }


    @SubscribeMessage('joinRoom')
    handleJoinRoom(
        @MessageBody() roomName: string,
        @ConnectedSocket() client: Socket
    ) {
        client.join(roomName);

        client.emit('joinedRoom', `You joined room: ${roomName}`);
        console.log('joinedRoom', `You joined room: ${roomName}`);
    }


    @SubscribeMessage('sendToRoom')
    handleSendToRoom(@MessageBody() data: { room: string; message: string }, @ConnectedSocket() client: Socket) {
        client.to(data.room).emit('roomMessage', data.message);
    }


}
