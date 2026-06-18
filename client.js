import { io } from "socket.io-client";
import readline from "node:readline/promises";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const socket = io("http://0.0.0.0:3000");

socket.on("connect", async () => {
  console.log("a mãe tá on!");

  const username = await rl.question("Escolha ousername: ");
  socket.emit("registrar", username);

  socket.on("registrado", (nome) => {
    console.log(`Bem vindo "${nome}".`);
  });

  socket.on("mensagem", (message) => {
    console.log("Mensagem recebida: " + message);
  });

  socket.on("mensagem-privada", ({ de, texto }) => {
    console.log(`[privado de ${de}]: ${texto}`);
  });

  socket.on("mensagem-privada-enviada", ({ para, texto }) => {
    console.log(`[privado para ${para}]: ${texto}`);
  });

  while (true) {
    const mensagem = await rl.question("Digite a mensagem: ");
    socket.emit("mensagem", mensagem);
  }
});