const WebSocket = require("ws");
const http = require("http");
const fs = require("fs");
const path = require("path");

const server = http.createServer((req, res) => {
  const filePath = path.join(__dirname, "public", req.url === "/" ? "customer.html" : req.url);
  const ext = path.extname(filePath);

  const contentType = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".css": "text/css"
  }[ext] || "text/plain";

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end("Page not found");
    } else {
      res.writeHead(200, { "Content-Type": contentType });
      res.end(content);
    }
  });
});

const wss = new WebSocket.Server({ server });

let sellerClients = [];

wss.on("connection", (ws) => {
  ws.on("message", (data) => {
    const msg = JSON.parse(data);

    // Seller connects
    if (msg.type === "SELLER") {
      sellerClients.push(ws);
      console.log("Seller connected");
    }

    // Customer adds product
    if (msg.type === "ADD_TO_CART") {
      sellerClients.forEach(seller =>
        seller.send(JSON.stringify(msg))
      );
    }
  });

  ws.on("close", () => {
    sellerClients = sellerClients.filter(client => client !== ws);
  });
});

server.listen(3000, "0.0.0.0", () => {
  console.log("Server running on port 3000");
});

