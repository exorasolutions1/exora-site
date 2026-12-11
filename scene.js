/* ExoraSolutions career bridge: from where you are to your next role. */
(() => {
  'use strict';

  const container = document.querySelector('[data-network-container]');
  const canvas = document.querySelector('[data-network]');
  if (!container || !canvas) return;
  const context = canvas.getContext('2d');
  if (!context) return;

  const TAU = Math.PI * 2;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const palettes = { first: [157, 242, 207], switch: [134, 200, 239], growth: [241, 215, 155] };
  const destinationLabels = {
    first: 'YOUR FIRST OFFER',
    switch: 'YOUR NEXT COMPANY',
    growth: 'YOUR BIGGER ROLE'
  };
  let rgb = [...palettes.first];
  let width = 0;
  let height = 0;
  let particles = [];
  let animationFrame = null;
  let running = false;
  let inView = true;

  const random = seed => {
    const value = Math.sin(seed * 19.19) * 43758.5453;
    return value - Math.floor(value);
  };

  function buildField() {
    particles = Array.from({ length: width < 430 ? 14 : 24 }, (_, index) => ({
      x: (random(index + 2) - 0.5) * 4.8,
      y: (random(index + 32) - 0.5) * 2.2,
      z: random(index + 62) * 1.5 - 0.15,
      size: 0.35 + random(index + 92) * 0.85,
      phase: random(index + 122) * TAU
    }));
  }

  // The bridge rises gently between the candidate and opportunity islands.
  function pathPoint(progress) {
    return {
      x: -0.91 + progress * 1.82,
      y: 0.02 - Math.sin(progress * Math.PI) * 0.07,
      z: 0.08 + Math.sin(progress * Math.PI) * 0.14
    };
  }

  function bridgePoint(progress, lane = 0, lift = 0) {
    const point = pathPoint(progress);
    return { x: point.x, y: point.y + lane, z: point.z + lift };
  }

  function resizeNetwork() {
    const bounds = canvas.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
    buildField();
    renderNetwork(performance.now());
  }

  function renderNetwork(time) {
    context.clearRect(0, 0, width, height);
    const motionTime = reduceMotion.matches ? 1600 : time;
    const goal = container.dataset.activeGoal || 'first';
    const targetRgb = palettes[goal] || palettes.first;
    rgb = rgb.map((channel, index) => reduceMotion.matches
      ? targetRgb[index]
      : channel + (targetRgb[index] - channel) * 0.07);
    pointer.x += (pointer.targetX - pointer.x) * 0.045;
    pointer.y += (pointer.targetY - pointer.y) * 0.045;

    const scale = Math.min(width / 5.15, height / 3.25);
    const centreX = width * 0.5;
    const centreY = height * 0.52 + (reduceMotion.matches ? 0 : Math.sin(motionTime * 0.00065) * 2.5);
    const yaw = -0.13 + pointer.x * 0.075;
    const depth = 0.44 + pointer.y * 0.035;
    const cosYaw = Math.cos(yaw);
    const sinYaw = Math.sin(yaw);
    const colour = alpha => `rgba(${rgb.map(Math.round).join(',')},${alpha})`;

    function project(point) {
      const horizontal = point.x * cosYaw - point.y * sinYaw;
      const receding = point.x * sinYaw + point.y * cosYaw;
      return {
        x: centreX + horizontal * scale,
        y: centreY + receding * scale * depth - point.z * scale
      };
    }

    function polygon(points, fill, stroke = null, lineWidth = 1) {
      context.beginPath();
      points.forEach((point, index) => {
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      });
      context.closePath();
      if (fill) {
        context.fillStyle = fill;
        context.fill();
      }
      if (stroke) {
        context.strokeStyle = stroke;
        context.lineWidth = lineWidth;
        context.stroke();
      }
    }

    function line(start, end, stroke, lineWidth = 1, glow = 0) {
      context.save();
      context.beginPath();
      context.moveTo(start.x, start.y);
      context.lineTo(end.x, end.y);
      context.strokeStyle = stroke;
      context.lineWidth = lineWidth;
      context.lineCap = 'round';
      context.shadowColor = colour(0.75);
      context.shadowBlur = glow;
      context.stroke();
      context.restore();
    }

    function roundedRectPath(x, y, w, h, radius) {
      const r = Math.min(radius, w / 2, h / 2);
      context.beginPath();
      context.moveTo(x + r, y);
      context.lineTo(x + w - r, y);
      context.arcTo(x + w, y, x + w, y + r, r);
      context.lineTo(x + w, y + h - r);
      context.arcTo(x + w, y + h, x + w - r, y + h, r);
      context.lineTo(x + r, y + h);
      context.arcTo(x, y + h, x, y + h - r, r);
      context.lineTo(x, y + r);
      context.arcTo(x, y, x + r, y, r);
      context.closePath();
    }

    function drawLabel(text, point, emphasized = false) {
      const fontSize = Math.max(9, Math.min(11, scale * 0.108));
      context.save();
      context.font = `${emphasized ? 700 : 600} ${fontSize}px "Segoe UI",Arial,sans-serif`;
      const padding = emphasized ? 11 : 8;
      const dotSpace = emphasized ? 11 : 0;
      const labelWidth = context.measureText(text).width + padding * 2 + dotSpace;
      const labelHeight = fontSize + (emphasized ? 13 : 10);
      context.shadowColor = emphasized ? colour(0.35) : 'rgba(0,0,0,0.3)';
      context.shadowBlur = emphasized ? 20 : 10;
      roundedRectPath(point.x - labelWidth / 2, point.y - labelHeight / 2, labelWidth, labelHeight, labelHeight / 2);
      context.fillStyle = emphasized ? 'rgba(9,35,41,0.96)' : 'rgba(5,21,29,0.9)';
      context.fill();
      context.shadowBlur = 0;
      context.strokeStyle = colour(emphasized ? 0.48 : 0.22);
      context.lineWidth = 0.8;
      context.stroke();
      if (emphasized) {
        context.fillStyle = colour(1);
        context.beginPath();
        context.arc(point.x - labelWidth / 2 + padding + 2, point.y, 2.4, 0, TAU);
        context.fill();
      }
      context.fillStyle = emphasized ? '#e8fff5' : '#d6e6e3';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(text, point.x + dotSpace / 2, point.y + 0.4);
      context.restore();
    }

    function worldEllipse(cx, cy, z, radiusX, radiusY, start = 0, end = TAU) {
      return Array.from({ length: 65 }, (_, index) => {
        const angle = start + (index / 64) * (end - start);
        return project({
          x: cx + Math.cos(angle) * radiusX,
          y: cy + Math.sin(angle) * radiusY,
          z
        });
      });
    }

    function ellipsePath(points) {
      context.beginPath();
      points.forEach((point, index) => {
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      });
      context.closePath();
    }

    function drawIsland(cx, cy, radius, destination = false) {
      const top = worldEllipse(cx, cy, 0.04, radius, radius * 0.72);
      const bottom = worldEllipse(cx, cy, -0.2, radius * 0.94, radius * 0.67);
      ellipsePath(bottom);
      context.fillStyle = 'rgba(3,15,23,0.9)';
      context.fill();

      const frontTop = worldEllipse(cx, cy, 0.04, radius, radius * 0.72, 0, Math.PI);
      const frontBottom = worldEllipse(cx, cy, -0.2, radius * 0.94, radius * 0.67, 0, Math.PI).reverse();
      const sideGradient = context.createLinearGradient(0, frontTop[32].y - 20, 0, frontBottom[32].y + 20);
      sideGradient.addColorStop(0, colour(destination ? 0.24 : 0.16));
      sideGradient.addColorStop(0.35, 'rgba(10,39,46,0.96)');
      sideGradient.addColorStop(1, 'rgba(3,17,26,0.98)');
      polygon([...frontTop, ...frontBottom], sideGradient, colour(0.14), 0.7);

      for (let index = 4; index < frontTop.length - 3; index += 8) {
        line(frontTop[index], frontBottom[frontBottom.length - 1 - index], colour(0.1), 0.65);
      }

      ellipsePath(top);
      const topGradient = context.createLinearGradient(
        centreX + cx * scale - radius * scale, centreY - radius * scale * 0.4,
        centreX + cx * scale + radius * scale, centreY + radius * scale * 0.4
      );
      topGradient.addColorStop(0, colour(destination ? 0.25 : 0.16));
      topGradient.addColorStop(0.42, 'rgba(17,57,61,0.98)');
      topGradient.addColorStop(1, 'rgba(7,29,38,0.99)');
      context.fillStyle = topGradient;
      context.fill();
      context.strokeStyle = colour(destination ? 0.58 : 0.34);
      context.lineWidth = 1.15;
      context.stroke();

      ellipsePath(worldEllipse(cx, cy, 0.052, radius * 0.81, radius * 0.58));
      context.strokeStyle = colour(0.12);
      context.lineWidth = 0.75;
      context.stroke();

      for (let index = 0; index < 8; index += 1) {
        const angle = (index / 8) * TAU;
        const stud = project({
          x: cx + Math.cos(angle) * radius * 0.89,
          y: cy + Math.sin(angle) * radius * 0.64,
          z: 0.065
        });
        context.beginPath();
        context.arc(stud.x, stud.y, destination ? 1.5 : 1.15, 0, TAU);
        context.fillStyle = colour(index % 2 ? 0.25 : 0.55);
        context.fill();
      }
    }

    function drawCandidate() {
      const x = -1.45;
      const y = 0;
      const bob = reduceMotion.matches ? 0 : Math.sin(motionTime * 0.0012) * 0.012;
      const at = (dx, z, dy = 0) => project({ x: x + dx, y: y + dy, z: z + bob });
      const foot = at(0, 0.07);
      context.save();
      context.translate(foot.x, foot.y + 2);
      context.scale(1, 0.32);
      context.beginPath();
      context.arc(0, 0, scale * 0.23, 0, TAU);
      context.fillStyle = 'rgba(0,8,14,0.36)';
      context.fill();
      context.restore();

      line(at(-0.07, 0.34), at(-0.11, 0.08, 0.03), '#142d3a', scale * 0.075);
      line(at(0.07, 0.34), at(0.12, 0.08, 0.02), '#142d3a', scale * 0.075);
      line(at(-0.11, 0.08, 0.03), at(-0.17, 0.065, 0.07), '#8ba9aa', scale * 0.065);
      line(at(0.12, 0.08, 0.02), at(0.18, 0.065, 0.06), '#8ba9aa', scale * 0.065);
      line(at(0, 0.35), at(0, 0.65), colour(0.82), scale * 0.19, 5);
      line(at(-0.07, 0.58), at(-0.2, 0.38, 0.04), '#a7cbc3', scale * 0.055);
      line(at(0.07, 0.58), at(0.19, 0.4, 0.07), '#a7cbc3', scale * 0.055);

      const collar = at(0, 0.62, 0.02);
      polygon([
        { x: collar.x - scale * 0.055, y: collar.y - scale * 0.035 },
        { x: collar.x + scale * 0.055, y: collar.y - scale * 0.035 },
        { x: collar.x, y: collar.y + scale * 0.065 }
      ], 'rgba(235,255,248,0.8)');

      const head = at(0, 0.79);
      const face = context.createRadialGradient(
        head.x - scale * 0.035, head.y - scale * 0.045, 1,
        head.x, head.y, scale * 0.12
      );
      face.addColorStop(0, '#f1fff9');
      face.addColorStop(0.55, '#bddbd3');
      face.addColorStop(1, '#729b96');
      context.beginPath();
      context.arc(head.x, head.y, scale * 0.108, 0, TAU);
      context.fillStyle = face;
      context.fill();
      context.beginPath();
      context.arc(head.x, head.y - scale * 0.018, scale * 0.105, Math.PI * 1.03, Math.PI * 1.93);
      context.strokeStyle = '#17323b';
      context.lineWidth = scale * 0.045;
      context.stroke();

      // The resume in the candidate's hand makes the starting point recognisable.
      const resume = at(0.2, 0.39, 0.09);
      context.save();
      context.translate(resume.x, resume.y);
      context.rotate(-0.16);
      roundedRectPath(-scale * 0.075, -scale * 0.1, scale * 0.15, scale * 0.2, 2);
      context.fillStyle = '#e6f5ef';
      context.fill();
      context.strokeStyle = colour(0.7);
      context.lineWidth = 0.7;
      context.stroke();
      for (let index = 0; index < 3; index += 1) {
        context.beginPath();
        context.moveTo(-scale * 0.045, -scale * 0.045 + index * scale * 0.04);
        context.lineTo(scale * (index === 2 ? 0.015 : 0.045), -scale * 0.045 + index * scale * 0.04);
        context.strokeStyle = '#548078';
        context.lineWidth = 0.8;
        context.stroke();
      }
      context.restore();
    }

    function drawBox(cx, cy, baseZ, boxWidth, boxDepth, boxHeight) {
      const x0 = cx - boxWidth / 2;
      const x1 = cx + boxWidth / 2;
      const y0 = cy - boxDepth / 2;
      const y1 = cy + boxDepth / 2;
      const z0 = baseZ;
      const z1 = baseZ + boxHeight;
      const front = [
        project({ x: x0, y: y1, z: z0 }), project({ x: x1, y: y1, z: z0 }),
        project({ x: x1, y: y1, z: z1 }), project({ x: x0, y: y1, z: z1 })
      ];
      const side = [
        project({ x: x1, y: y0, z: z0 }), project({ x: x1, y: y1, z: z0 }),
        project({ x: x1, y: y1, z: z1 }), project({ x: x1, y: y0, z: z1 })
      ];
      const top = [
        project({ x: x0, y: y0, z: z1 }), project({ x: x1, y: y0, z: z1 }),
        project({ x: x1, y: y1, z: z1 }), project({ x: x0, y: y1, z: z1 })
      ];
      polygon(side, colour(0.18), colour(0.42), 0.8);
      polygon(front, 'rgba(16,55,59,0.98)', colour(0.55), 0.9);
      polygon(top, colour(0.38), colour(0.72), 0.9);
      line(front[0], front[1], colour(0.3), 1);
      return { front, side, top };
    }

    function drawGoalIcon(type, x, y, size) {
      context.save();
      context.translate(x, y);
      context.strokeStyle = '#245c51';
      context.fillStyle = '#245c51';
      context.lineWidth = Math.max(1.3, size * 0.11);
      context.lineCap = 'round';
      context.lineJoin = 'round';
      if (type === 'switch') {
        context.beginPath();
        context.moveTo(-size * 0.55, -size * 0.2);
        context.lineTo(size * 0.45, -size * 0.2);
        context.lineTo(size * 0.2, -size * 0.45);
        context.moveTo(size * 0.55, size * 0.25);
        context.lineTo(-size * 0.45, size * 0.25);
        context.lineTo(-size * 0.2, size * 0.5);
        context.stroke();
      } else if (type === 'growth') {
        for (let index = 0; index < 3; index += 1) {
          const barHeight = size * (0.3 + index * 0.22);
          context.fillRect(-size * 0.55 + index * size * 0.42, size * 0.45 - barHeight, size * 0.22, barHeight);
        }
      } else {
        context.beginPath();
        context.moveTo(-size * 0.5, 0);
        context.lineTo(-size * 0.12, size * 0.38);
        context.lineTo(size * 0.58, -size * 0.42);
        context.stroke();
      }
      context.restore();
    }

    function drawOfferLetter(type) {
      const anchor = project({ x: 1.43, y: -0.04, z: 0.75 });
      const pageWidth = scale * 0.42;
      const pageHeight = scale * 0.55;
      context.save();
      context.translate(anchor.x, anchor.y);
      context.rotate(0.055);
      context.shadowColor = colour(0.35);
      context.shadowBlur = 18;
      roundedRectPath(-pageWidth / 2, -pageHeight / 2, pageWidth, pageHeight, 3);
      context.fillStyle = 'rgba(229,248,240,0.96)';
      context.fill();
      context.shadowBlur = 0;
      context.strokeStyle = colour(0.75);
      context.lineWidth = 0.8;
      context.stroke();
      context.fillStyle = colour(0.55);
      context.fillRect(-pageWidth * 0.32, -pageHeight * 0.34, pageWidth * 0.3, 2);
      for (let index = 0; index < 2; index += 1) {
        context.fillStyle = 'rgba(43,91,80,0.34)';
        context.fillRect(-pageWidth * 0.32, -pageHeight * 0.2 + index * 6, pageWidth * (0.64 - index * 0.16), 1.4);
      }
      drawGoalIcon(type, 0, pageHeight * 0.14, pageWidth * 0.34);
      context.restore();
    }

    function drawBriefcase(type) {
      drawOfferLetter(type);
      drawBox(1.43, 0.07, 0.12, 0.64, 0.34, 0.36);
      const handleLeftBottom = project({ x: 1.3, y: 0.07, z: 0.48 });
      const handleLeftTop = project({ x: 1.3, y: 0.07, z: 0.66 });
      const handleRightTop = project({ x: 1.56, y: 0.07, z: 0.66 });
      const handleRightBottom = project({ x: 1.56, y: 0.07, z: 0.48 });
      context.beginPath();
      context.moveTo(handleLeftBottom.x, handleLeftBottom.y);
      context.lineTo(handleLeftTop.x, handleLeftTop.y);
      context.lineTo(handleRightTop.x, handleRightTop.y);
      context.lineTo(handleRightBottom.x, handleRightBottom.y);
      context.strokeStyle = colour(0.85);
      context.lineWidth = Math.max(2, scale * 0.035);
      context.stroke();
      [-0.2, 0.2].forEach(offset => {
        const clasp = project({ x: 1.43 + offset, y: 0.245, z: 0.32 });
        context.fillStyle = colour(0.85);
        context.fillRect(clasp.x - 1.5, clasp.y - 2, 3, 4);
      });
      const badge = project({ x: 1.43, y: 0.25, z: 0.24 });
      context.beginPath();
      context.arc(badge.x, badge.y, scale * 0.07, 0, TAU);
      context.fillStyle = colour(0.92);
      context.fill();
      drawGoalIcon(type, badge.x, badge.y, scale * 0.065);
    }

    function drawBridge() {
      // Structural supports and a real deck make the connection read as a bridge.
      [0.24, 0.5, 0.76].forEach(progress => {
        line(project(bridgePoint(progress, 0.12, -0.08)), project(bridgePoint(progress, 0.12, -0.3)), colour(0.22), scale * 0.035);
        line(project(bridgePoint(progress, -0.12, -0.08)), project(bridgePoint(progress, 0.12, -0.3)), colour(0.12), scale * 0.022);
      });

      const segments = 36;
      for (let index = 0; index < segments; index += 1) {
        const start = index / segments;
        const end = (index + 1) / segments;
        const frontSide = [
          project(bridgePoint(start, 0.17, 0)), project(bridgePoint(end, 0.17, 0)),
          project(bridgePoint(end, 0.17, -0.1)), project(bridgePoint(start, 0.17, -0.1))
        ];
        polygon(frontSide, index % 2 ? 'rgba(7,29,37,0.98)' : 'rgba(10,38,43,0.98)', colour(0.1), 0.45);
        const deck = [
          project(bridgePoint(start, -0.17, 0)), project(bridgePoint(end, -0.17, 0)),
          project(bridgePoint(end, 0.17, 0)), project(bridgePoint(start, 0.17, 0))
        ];
        polygon(deck, index % 2 ? colour(0.1) : colour(0.15), colour(0.12), 0.45);
      }

      // Slim rails, joints and posts add detail without obscuring the route.
      [-0.19, 0.19].forEach(lane => {
        for (let index = 0; index <= 8; index += 1) {
          const progress = index / 8;
          line(project(bridgePoint(progress, lane, 0.01)), project(bridgePoint(progress, lane, 0.17)), colour(0.38), 0.85);
        }
        for (let index = 0; index < 32; index += 1) {
          line(project(bridgePoint(index / 32, lane, 0.17)), project(bridgePoint((index + 1) / 32, lane, 0.17)), colour(0.38), 0.85);
        }
      });

      const route = Array.from({ length: 65 }, (_, index) => project(bridgePoint(index / 64, 0, 0.035)));
      context.save();
      context.beginPath();
      route.forEach((point, index) => {
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      });
      context.strokeStyle = colour(0.88);
      context.lineWidth = Math.max(2, scale * 0.027);
      context.lineCap = 'round';
      context.shadowColor = colour(0.8);
      context.shadowBlur = 9;
      context.stroke();
      context.restore();

      [0.12, 0.37, 0.63, 0.88].forEach(progress => {
        const tip = project(bridgePoint(progress + 0.018, 0, 0.055));
        const tail = project(bridgePoint(progress - 0.018, 0, 0.055));
        const angle = Math.atan2(tip.y - tail.y, tip.x - tail.x);
        const size = Math.max(3, scale * 0.045);
        context.save();
        context.translate(tip.x, tip.y);
        context.rotate(angle);
        context.beginPath();
        context.moveTo(-size, -size * 0.65);
        context.lineTo(0, 0);
        context.lineTo(-size, size * 0.65);
        context.strokeStyle = '#effff8';
        context.lineWidth = 1.1;
        context.stroke();
        context.restore();
      });

      const labels = width < 430 ? ['DIRECT', 'SKILLS', 'PREPARE'] : ['DIRECTION', 'SKILLS', 'INTERVIEW'];
      [0.18, 0.5, 0.82].forEach((progress, index) => {
        const marker = project(bridgePoint(progress, 0, 0.075));
        context.beginPath();
        context.arc(marker.x, marker.y, Math.max(6, scale * 0.075), 0, TAU);
        context.fillStyle = '#0c2d34';
        context.fill();
        context.strokeStyle = colour(0.8);
        context.lineWidth = 1;
        context.stroke();
        context.fillStyle = '#e9fff5';
        context.font = `700 ${Math.max(8, scale * 0.082)}px "Segoe UI",Arial,sans-serif`;
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(String(index + 1), marker.x, marker.y + 0.5);

        const caption = project(bridgePoint(progress, 0.24, -0.22));
        context.fillStyle = 'rgba(184,213,207,0.82)';
        context.font = `600 ${Math.max(8.5, scale * 0.085)}px "Segoe UI",Arial,sans-serif`;
        context.fillText(labels[index], caption.x, caption.y + 9);
      });

      const guideAnchor = project(bridgePoint(0.5, 0, 0.64));
      line(project(bridgePoint(0.5, -0.05, 0.3)), project(bridgePoint(0.5, -0.05, 0.5)), colour(0.3), 0.8);
      drawLabel('EXORA GUIDANCE', guideAnchor, true);
    }

    // Quiet perspective grid and atmospheric light support the diorama.
    const ambient = context.createRadialGradient(centreX, centreY, 0, centreX, centreY, scale * 2.35);
    ambient.addColorStop(0, colour(0.085));
    ambient.addColorStop(0.58, colour(0.025));
    ambient.addColorStop(1, colour(0));
    context.fillStyle = ambient;
    context.fillRect(0, 0, width, height);

    for (let index = -5; index <= 5; index += 1) {
      line(project({ x: index * 0.48, y: -1.15, z: -0.32 }), project({ x: index * 0.48, y: 1.15, z: -0.32 }), 'rgba(132,188,179,0.035)', 0.55);
    }
    for (let index = -2; index <= 2; index += 1) {
      line(project({ x: -2.4, y: index * 0.48, z: -0.32 }), project({ x: 2.4, y: index * 0.48, z: -0.32 }), 'rgba(132,188,179,0.035)', 0.55);
    }

    particles.forEach(particle => {
      const point = project(particle);
      const shimmer = reduceMotion.matches ? 0.45 : 0.35 + Math.sin(motionTime * 0.0009 + particle.phase) * 0.18;
      context.beginPath();
      context.arc(point.x, point.y, particle.size, 0, TAU);
      context.fillStyle = `rgba(176,220,210,${Math.max(0.08, shimmer)})`;
      context.fill();
    });

    [-1.45, 1.43].forEach((x, index) => {
      const glowPoint = project({ x, y: 0.1, z: -0.22 });
      const glow = context.createRadialGradient(glowPoint.x, glowPoint.y, 0, glowPoint.x, glowPoint.y, scale * 0.95);
      glow.addColorStop(0, colour(index ? 0.13 : 0.075));
      glow.addColorStop(1, colour(0));
      context.fillStyle = glow;
      context.fillRect(glowPoint.x - scale, glowPoint.y - scale, scale * 2, scale * 2);
    });

    drawIsland(-1.45, 0, 0.73);
    drawIsland(1.43, 0, 0.79, true);
    drawBridge();

    // Continue the route across both islands, directly to the person and role.
    line(project({ x: -1.28, y: 0.02, z: 0.11 }), project(bridgePoint(0, 0, 0.04)), colour(0.72), 2, 5);
    line(project(bridgePoint(1, 0, 0.04)), project({ x: 1.22, y: 0.05, z: 0.13 }), colour(0.72), 2, 5);

    for (let index = 0; index < 4; index += 1) {
      const progress = reduceMotion.matches ? (index + 1) / 5 : (motionTime * 0.00009 + index / 4) % 1;
      for (let trail = 4; trail >= 0; trail -= 1) {
        const point = project(bridgePoint(Math.max(0, progress - trail * 0.012), 0, 0.075));
        const strength = 1 - trail / 5;
        context.beginPath();
        context.arc(point.x, point.y, Math.max(0.5, strength * 2), 0, TAU);
        context.fillStyle = colour(strength * 0.9);
        context.fill();
      }
    }

    drawCandidate();
    drawBriefcase(goal);

    const startLabel = project({ x: -1.45, y: 0.64, z: -0.18 });
    const destinationLabel = project({ x: 1.43, y: 0.68, z: -0.16 });
    drawLabel('WHERE YOU ARE', { x: startLabel.x, y: startLabel.y + 7 });
    drawLabel(destinationLabels[goal] || destinationLabels.first, { x: destinationLabel.x, y: destinationLabel.y + 7 });
  }

  function frame(time) {
    renderNetwork(time);
    animationFrame = running ? window.requestAnimationFrame(frame) : null;
  }

  function startNetwork() {
    if (running || reduceMotion.matches || !inView || document.hidden) return;
    running = true;
    animationFrame = window.requestAnimationFrame(frame);
  }

  function stopNetwork() {
    running = false;
    if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }

  container.addEventListener('pointermove', event => {
    if (reduceMotion.matches || event.pointerType === 'touch') return;
    const bounds = container.getBoundingClientRect();
    pointer.targetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    pointer.targetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
  });
  container.addEventListener('pointerleave', () => {
    pointer.targetX = 0;
    pointer.targetY = 0;
  });
  container.addEventListener('careergoalchange', () => {
    renderNetwork(performance.now());
    startNetwork();
  });

  if ('ResizeObserver' in window) new ResizeObserver(resizeNetwork).observe(canvas);
  else window.addEventListener('resize', resizeNetwork);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      inView = entries[0]?.isIntersecting ?? true;
      if (inView) startNetwork();
      else stopNetwork();
    }, { rootMargin: '100px' }).observe(container);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopNetwork();
    else startNetwork();
  });
  reduceMotion.addEventListener('change', () => {
    stopNetwork();
    pointer.x = pointer.y = pointer.targetX = pointer.targetY = 0;
    renderNetwork(0);
    startNetwork();
  });
  window.addEventListener('pagehide', stopNetwork);
  window.addEventListener('pageshow', startNetwork);

  resizeNetwork();
  container.classList.add('is-canvas-ready');
  startNetwork();
})();
