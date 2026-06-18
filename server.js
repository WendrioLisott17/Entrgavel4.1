import { createServer } from "http";
import { Server } from "socket.io";
import { HashTable } from "./hash-table.js";

const host = "0.0.0.0";
const port = 3000;

const usuarios = new HashTable(10);

const httpServer = createServer((req, res) => {
  res.writeHead(200);
  res.end("socket.io iniciado");
});

const io = new Server(httpServer, {
  cors: "*",
});

io.on("connection", (socket) => {
  console.log(`chegou o ${socket.id}`);

  socket.on("registrar", (username) => {
    const nome = (username || "").trim();

    usuarios.set(nome, socket.id);
    socket.data.username = nome;

    console.log(`usuário ${socket.id} registrado como "${nome}"`);
    socket.emit("registrado", nome);

    socket.broadcast.emit("mensagem", `${nome} entrou`);
  });

  socket.on("mensagem", (message) => {
  const mensagemLimpa = (message || "").trim();

  console.log("recebi uma mensagem:" + mensagemLimpa);

  const remetente = socket.data.username || socket.id;

  if (mensagemLimpa.startsWith("@")) {
    const espacoIndex = mensagemLimpa.indexOf(" ");

    if (espacoIndex === -1) {
      socket.emit("erro", "Formato inválido. Use: @usuario mensagem");
      return;
    }

    const destinatario = mensagemLimpa.slice(1, espacoIndex);
    const texto = mensagemLimpa.slice(espacoIndex + 1).trim();

    const idDestino = usuarios.get(destinatario);

    if (idDestino === null) {
      socket.emit("erro", `Usuário "${destinatario}" não encontrado ou offline.`);
      return;
    }

    io.to(idDestino).emit("mensagem-privada", {
      de: remetente,texto,
    });

    socket.emit("mensagem-privada-enviada", {
      para: destinatario,texto,
    });

    return;
  }

  socket.broadcast.emit("mensagem", `${remetente}: ${mensagemLimpa}`);
});

  socket.on("disconnect", () => {
    const nome = socket.data.username;

    if (nome) {
      usuarios.delete(nome);
      socket.broadcast.emit("mensagem", `${nome} saiu`);
    } 
  });
});

httpServer.listen(port, host, () =>
  console.log(`Servidor http rodando em http://${host}:${port}`),
);