// パーティクルシステム
let particles = [];
let trails = [];
let t = 0;
let centerX, centerY;

// パーティクルクラス
class Particle {
  constructor() {
    this.x = random(width);
    this.y = random(height);
    this.vx = random(-2, 2);
    this.vy = random(-2, 2);
    this.size = random(3, 8);
    this.alpha = random(150, 255);
    this.life = random(150, 300);
    this.maxLife = this.life;
    this.color = color(random(255), random(255), random(255));
    this.trail = [];
    this.trailLength = 20;
  }

  update() {
    // 軌跡を追加
    this.trail.push({ x: this.x, y: this.y, alpha: this.alpha });
    if (this.trail.length > this.trailLength) {
      this.trail.shift();
    }

    // 渦巻き効果
    let dx = this.x - centerX;
    let dy = this.y - centerY;
    let distance = sqrt(dx * dx + dy * dy);
    let angle = atan2(dy, dx);

    // 渦巻き力
    let spiralForce = 0.5;
    this.vx += cos(angle + PI / 2) * spiralForce * (1 / (distance + 1));
    this.vy += sin(angle + PI / 2) * spiralForce * (1 / (distance + 1));

    // 速度制限
    let speed = sqrt(this.vx * this.vx + this.vy * this.vy);
    if (speed > 5) {
      this.vx = (this.vx / speed) * 5;
      this.vy = (this.vy / speed) * 5;
    }

    this.x += this.vx;
    this.y += this.vy;
    this.life--;

    // 画面端で跳ね返る（より弾力的に）
    if (this.x < 0 || this.x > width) {
      this.vx *= -1.2;
      this.x = constrain(this.x, 0, width);
    }
    if (this.y < 0 || this.y > height) {
      this.vy *= -1.2;
      this.y = constrain(this.y, 0, height);
    }

    // 色の変化（グレー寄り）
    let grayBase = 180 + sin(t * 0.1 + this.x * 0.01) * 30;
    let blueTint = 20 + sin(t * 0.15 + this.y * 0.01) * 15;
    this.color = color(grayBase, grayBase, grayBase + blueTint);
  }

  display() {
    // 軌跡を描画
    for (let i = 0; i < this.trail.length; i++) {
      let trailAlpha = map(i, 0, this.trail.length, 0, this.alpha);
      stroke(
        red(this.color),
        green(this.color),
        blue(this.color),
        trailAlpha * 0.3
      );
      strokeWeight(this.size * 0.5);
      if (i > 0) {
        line(
          this.trail[i - 1].x,
          this.trail[i - 1].y,
          this.trail[i].x,
          this.trail[i].y
        );
      }
    }

    // メインパーティクル
    stroke(red(this.color), green(this.color), blue(this.color), this.alpha);
    strokeWeight(this.size);
    point(this.x, this.y);

    // 光る効果
    stroke(255, 255, 255, this.alpha * 0.5);
    strokeWeight(this.size * 0.3);
    point(this.x, this.y);
  }
}

// 波紋クラス
class Ripple {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 0;
    this.maxRadius = 200;
    this.alpha = 255;
    this.speed = 3;
  }

  update() {
    this.radius += this.speed;
    this.alpha = map(this.radius, 0, this.maxRadius, 255, 0);
  }

  display() {
    if (this.alpha > 0) {
      noFill();
      stroke(255, 255, 255, this.alpha);
      strokeWeight(2);
      ellipse(this.x, this.y, this.radius * 2);
    }
  }
}

let ripples = [];

// p5.js セットアップ関数
function setup() {
  createCanvas(windowWidth, windowHeight);
  strokeWeight(1);
  centerX = width / 2;
  centerY = height / 2;

  // キャンバスをローディングコンテナの下に配置
  canvas.style.zIndex = "1";
  canvas.style.position = "fixed";
  canvas.style.top = "0";
  canvas.style.left = "0";

  // パーティクルを初期化
  for (let i = 0; i < 80; i++) {
    particles.push(new Particle());
  }
}

// ウィンドウリサイズ時の処理
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  centerX = width / 2;
  centerY = height / 2;
}

// p5.js 描画関数（毎フレーム実行）
function draw() {
  // 背景色を設定（夜のようなグレー）
  background(139, 139, 139);

  // 動的なグリッド（より複雑に）
  stroke(255, 255, 255, 20);
  strokeWeight(0.3);
  let gridSize = 80;
  for (let x = 0; x < width; x += gridSize) {
    for (let y = 0; y < height; y += gridSize) {
      let offsetX = sin(t * 0.3 + x * 0.02) * 15;
      let offsetY = cos(t * 0.4 + y * 0.02) * 15;
      line(x + offsetX, y, x + offsetX, y + gridSize);
      line(x, y + offsetY, x + gridSize, y + offsetY);
    }
  }

  // 波紋を更新・描画
  for (let i = ripples.length - 1; i >= 0; i--) {
    ripples[i].update();
    ripples[i].display();
    if (ripples[i].alpha <= 0) {
      ripples.splice(i, 1);
    }
  }

  // パーティクルを更新・描画
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].display();

    // 寿命が尽きたパーティクルを削除
    if (particles[i].life <= 0) {
      particles.splice(i, 1);
    }
  }

  // 新しいパーティクルを追加
  if (particles.length < 80) {
    particles.push(new Particle());
  }

  // パーティクル間の線を描画（より動的に）
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      let d = dist(
        particles[i].x,
        particles[i].y,
        particles[j].x,
        particles[j].y
      );
      if (d < 120) {
        let alpha = map(d, 0, 120, 50, 0);
        stroke(255, 255, 255, alpha);
        strokeWeight(0.5);
        line(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
      }
    }
  }

  // 中心からの放射状の線
  stroke(255, 255, 255, 30);
  strokeWeight(1);
  for (let i = 0; i < 12; i++) {
    let angle = (TWO_PI / 12) * i + t * 0.5;
    let x1 = centerX + cos(angle) * 50;
    let y1 = centerY + sin(angle) * 50;
    let x2 = centerX + cos(angle) * 300;
    let y2 = centerY + sin(angle) * 300;
    line(x1, y1, x2, y2);
  }

  // 時々波紋を追加
  if (frameCount % 60 === 0) {
    ripples.push(new Ripple(random(width), random(height)));
  }

  // 時間を進める
  t += 0.03;
}
