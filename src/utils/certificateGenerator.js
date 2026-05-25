// High-fidelity futuristic canvas certificate drawing utility.

export const drawCertificate = (canvas, studentName, courseName, certId, issueDate) => {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  // Set dimensions for high-resolution output (1200 x 800)
  canvas.width = 1200;
  canvas.height = 800;
  
  // 1. Draw Deep Cyber Background
  ctx.fillStyle = '#06060c';
  ctx.fillRect(0, 0, 1200, 800);
  
  // Draw subtle digital background grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
  ctx.lineWidth = 1;
  for (let i = 0; i < canvas.width; i += 40) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, canvas.height);
    ctx.stroke();
  }
  for (let j = 0; j < canvas.height; j += 40) {
    ctx.beginPath();
    ctx.moveTo(0, j);
    ctx.lineTo(canvas.width, j);
    ctx.stroke();
  }

  // 2. Draw Futuristic Glowing Neon Borders
  // Outer Border (Cyan)
  ctx.strokeStyle = '#00f2fe';
  ctx.lineWidth = 6;
  ctx.shadowColor = '#00f2fe';
  ctx.shadowBlur = 15;
  ctx.strokeRect(30, 30, 1140, 740);

  // Inner Border (Purple)
  ctx.strokeStyle = '#b927fc';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#b927fc';
  ctx.shadowBlur = 8;
  ctx.strokeRect(45, 45, 1110, 710);
  ctx.shadowBlur = 0; // Reset shadows for text

  // 3. Draw Corner Geometric Tech Decors
  const drawCornerTech = (x, y, xDir, yDir) => {
    ctx.strokeStyle = '#00f2fe';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + yDir * 50);
    ctx.lineTo(x, y);
    ctx.lineTo(x + xDir * 50, y);
    ctx.stroke();

    ctx.strokeStyle = '#b927fc';
    ctx.beginPath();
    ctx.moveTo(x + xDir * 15, y + yDir * 15);
    ctx.lineTo(x + xDir * 35, y + yDir * 15);
    ctx.moveTo(x + xDir * 15, y + yDir * 15);
    ctx.lineTo(x + xDir * 15, y + yDir * 35);
    ctx.stroke();
  };

  drawCornerTech(45, 45, 1, 1);       // Top-left
  drawCornerTech(1155, 45, -1, 1);    // Top-right
  drawCornerTech(45, 755, 1, -1);     // Bottom-left
  drawCornerTech(1155, 755, -1, -1);  // Bottom-right

  // 4. Header Typography
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px "Orbitron"';
  ctx.textAlign = 'center';
  ctx.fillText('TECHWORSH SKILL BOOTCAMP PLATFORM', 600, 100);

  // Subtitle
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.font = '14px "Inter"';
  ctx.fillText('VERIFIED CYBER ACADEMIC RECORD', 600, 125);

  // Title: CERTIFICATE OF COMPLETION
  // Draw glowing text shadow for main title
  ctx.shadowColor = '#00f2fe';
  ctx.shadowBlur = 20;
  ctx.fillStyle = '#00f2fe';
  ctx.font = '900 48px "Orbitron"';
  ctx.fillText('CERTIFICATE OF COMPLETION', 600, 200);
  ctx.shadowBlur = 0; // reset

  // 5. Body Text
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.font = '300 18px "Inter"';
  ctx.fillText('This cyber credential is proud and official validation that', 600, 270);

  // Student Name
  ctx.shadowColor = '#b927fc';
  ctx.shadowBlur = 15;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px "Orbitron"';
  ctx.fillText(studentName.toUpperCase(), 600, 340);
  ctx.shadowBlur = 0;

  // Horizontal divider
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(400, 380);
  ctx.lineTo(800, 380);
  ctx.stroke();

  // Completion criteria
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.font = 'italic 16px "Inter"';
  ctx.fillText('has completed all required lessons, task assignments, and projects in', 600, 420);

  // Course Name
  ctx.fillStyle = '#00f2fe';
  ctx.font = 'bold 28px "Orbitron"';
  ctx.fillText(courseName, 600, 470);

  // Footer labels, seal, and details
  // Left: Date & ID Info
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.font = '12px "Orbitron"';
  ctx.fillText('CREDENTIAL DETAILS', 100, 560);
  
  ctx.fillStyle = '#ffffff';
  ctx.font = '14px "Inter"';
  ctx.fillText(`ISSUED DATE:  ${new Date(issueDate).toLocaleDateString()}`, 100, 590);
  ctx.fillText(`CERTIFICATE ID:  ${certId}`, 100, 620);
  ctx.fillText(`VERIFICATION STATUS:  SECURE & ACTIVE`, 100, 650);

  // Center: Simulated Glowing Cyber QR Code
  ctx.shadowColor = '#00f2fe';
  ctx.shadowBlur = 10;
  ctx.fillStyle = 'rgba(0, 242, 254, 0.05)';
  ctx.fillRect(540, 540, 120, 120);
  ctx.strokeStyle = '#00f2fe';
  ctx.lineWidth = 2;
  ctx.strokeRect(540, 540, 120, 120);

  // Draw simulated QR matrix blocks
  ctx.fillStyle = '#00f2fe';
  // Anchor blocks
  ctx.fillRect(545, 545, 30, 30);
  ctx.clearRect(551, 551, 18, 18);
  ctx.fillRect(555, 555, 10, 10);

  ctx.fillRect(625, 545, 30, 30);
  ctx.clearRect(631, 551, 18, 18);
  ctx.fillRect(635, 555, 10, 10);

  ctx.fillRect(545, 625, 30, 30);
  ctx.clearRect(551, 631, 18, 18);
  ctx.fillRect(555, 635, 10, 10);

  // Random matrix dots
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      // Skip corner anchors
      if ((r < 3 && c < 3) || (r < 3 && c > 6) || (r > 6 && c < 3)) continue;
      if (Math.random() > 0.4) {
        ctx.fillRect(545 + c * 11, 545 + r * 11, 7, 7);
      }
    }
  }
  
  ctx.shadowBlur = 0;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.font = '10px "Orbitron"';
  ctx.fillText('SCAN TO VERIFY', 600, 680);

  // Right: Signature
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.font = '12px "Orbitron"';
  ctx.fillText('AUTHORIZED SIGNATURES', 1100, 545);

  // Draw handwritten-style signature 1 (Founder)
  ctx.strokeStyle = '#e60067';
  ctx.shadowColor = '#e60067';
  ctx.shadowBlur = 5;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(900, 575);
  ctx.bezierCurveTo(930, 560, 950, 600, 980, 565);
  ctx.bezierCurveTo(1000, 595, 1020, 550, 1060, 570);
  ctx.stroke();
  
  // Draw handwritten-style signature 2 (Mentor)
  ctx.strokeStyle = '#00f2fe';
  ctx.shadowColor = '#00f2fe';
  ctx.shadowBlur = 5;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(920, 635);
  ctx.bezierCurveTo(950, 620, 970, 660, 1000, 625);
  ctx.bezierCurveTo(1020, 655, 1040, 610, 1080, 630);
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px "Inter"';
  ctx.fillText('Rukesh Babu Gantla', 1100, 595);
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.font = '11px "Inter"';
  ctx.fillText('Founder, TechWorsh', 1100, 610);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px "Inter"';
  ctx.fillText('Siva Naik M', 1100, 655);
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.font = '11px "Inter"';
  ctx.fillText('Core Program Mentor, TechWorsh', 1100, 670);
};
