
# 🎮 BlockDrop

BlockDrop is a browser-based Tetris-inspired puzzle game built using HTML, CSS, and JavaScript.

The project is created to practise web development, Git, Docker, and AWS cloud deployment.

## 🚀 Features

- Classic block-dropping gameplay
- Keyboard controls
- Score and level tracking
- Next block preview
- Hold block (Skip / Swap)
- Pause and restart functionality
- Responsive game controls

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript
- Git & GitHub
- Docker
- Nginx
- AWS (S3 and CloudFront)

## 📁 Project Structure

```text
blockdrop/
│
├── index.html
├── style.css
├── game.js
├── Dockerfile
├── .dockerignore
└── README.md
```

## 🎮 Controls

| Key | Action |
|---|---|
| ← | Move Left |
| → | Move Right |
| ↑ | Rotate |
| ↓ | Move Down |
| Space | Hard Drop |
| C | Skip / Swap Block |
| P | Pause Game |

## 💻 Run Locally

1. Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

2. Open the project folder:

```bash
cd blockdrop
```

3. Open `index.html` in your browser.

## 🐳 Run Using Docker

### Build Docker Image

```bash
docker build -t blockdrop:v1 .
```

### Run Container

```bash
docker run -d -p 8080:80 --name blockdrop-game blockdrop:v1
```

Open:

```text
http://localhost:8080
```

### Stop Container

```bash
docker stop blockdrop-game
```

### Remove Container

```bash
docker rm blockdrop-game
```

## ☁️ AWS Deployment

Planned cloud deployment using:

- Amazon S3 – Static website file storage
- Amazon CloudFront – Content delivery network
- AWS Certificate Manager – HTTPS certificate

## 🎯 Learning Objectives

This project helps practise:

- Frontend development
- Git version control
- Git branching and merging
- Docker images and containers
- Nginx web server
- AWS cloud deployment
- Basic DevOps workflows

## 👨‍💻 Author

Anuj Mishra

---

**BlockDrop – Drop Blocks. Beat Scores. Keep Playing!**
