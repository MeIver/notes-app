const express = require('express');
const bodyParser = require('body-parser');
const _ = require('lodash');
const moment = require('moment');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);
const PORT = 3000;

app.use(bodyParser.json());
app.use(express.static('public'));

let notes = [];

app.get('/api/notes', (req, res) => {
    res.json(notes);
});

app.post('/api/notes', (req, res) => {
    const newNote = {
        id: _.uniqueId('note_'),
        title: req.body.title,
        content: req.body.content,
        createdAt: moment().format(),
        updatedAt: moment().format()
    };
    notes.push(newNote);

    // 实时通知所有客户端
    io.emit('note-added', newNote);

    res.json(newNote);
});

// Socket.IO 连接处理
io.on('connection', (socket) => {
    console.log('用户已连接');

    socket.on('disconnect', () => {
        console.log('用户已断开连接');
    });
});

server.listen(PORT, () => {
    console.log(`在线笔记应用运行在 http://localhost:${PORT}`);
});