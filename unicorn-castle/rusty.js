// Rusty the Robot, traced from a drawing on paper. Points are measured on the photo, then shrunk to fit.
const fromPhoto = d => { let x = true; return d.replace(/-?\d+(\.\d+)?/g, v => { const r = x ? (v - 722) * 0.585 + 400 : (v - 275) * 0.585 + 22; x = !x; return n1(r); }); };
const P = fromPhoto;
// mood: false = asleep, true = happy, 'grumpy' = before he has been cleaned
function rustyEyes(c, mood) {
  for (const [x, y] of [[326, 245], [461, 257]]) {
    if (!mood) { c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(x, y - 4, 13, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); continue; }
    c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 17, 0, 7); c.fill(); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(x, y + 1, 9, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 3, y - 3, 3.5, 0, 7); c.fill();
  }
  if (mood === 'grumpy') line(c, 'M298 206 L348 224 M436 236 L492 224', 11);
}
function rustyMouth(c, mood) {
  if (mood === true || !mood) { c.fillStyle = '#fff'; c.fill(new Path2D(P('M617 752 L765 757 L765 812 L615 803 Z'))); line(c, P(mood ? 'M632 768 Q690 818 750 772' : 'M655 786 L725 788'), 7); return; }
  c.fillStyle = INK; c.fill(new Path2D(P('M617 752 L765 757 L765 812 L615 803 Z')));
  c.fillStyle = '#fff'; c.fill(new Path2D(P('M622 802 L640 772 L658 803 L676 772 L694 805 L712 774 L730 807 L746 776 L760 810 Z')));
}
const rivets = a => a.map(([x, y]) => P(oval(x, y, 9, 10))).join(' ');
const blob = (x, y, rx, ry, t) => P(bumpy(x, y, rx, ry, 5, 1.35, t));
FRIENDS.push({ id: 'rusty', name: 'Rusty the Robot', by: 'Dad and Izzy', extra: true,
  paint: { limbs: '#b9bccb', feet: '#b9bccb', soles: '#5e3422', body: '#ffb03a', 'body top': '#ff8a2b', head: '#e0283f', rust: '#b9693a', antenna: '#5e3422', dish: '#b9bccb', bolt: '#ffd630', heart: '#ff3b5c', frames: '#5e3422', plate: '#ffb03a', button1: '#3f9dff', button2: '#8fdc5a', button3: '#ffd630', belly: '#b9bccb', shoulder: '#ff8a2b' },
  parts: [
    ['leg', P('M556 1400 L660 1420 L658 1660 L553 1655 Z'), { g: 'limbs', l: P('M556 1475 Q605 1492 658 1478 M556 1530 Q605 1547 658 1533 M555 1585 Q605 1602 658 1588') }],
    ['leg', P('M828 1440 L955 1430 L952 1690 L820 1690 Z'), { g: 'limbs', l: P('M828 1528 Q890 1548 953 1524 M826 1590 Q890 1610 953 1587 M822 1648 Q890 1670 952 1646') }],
    ['feet', P('M553 1632 C480 1655 446 1725 456 1765 C530 1815 640 1815 692 1762 C728 1710 720 1638 662 1616 Q610 1645 553 1632 Z') + ' ' + P('M822 1672 C795 1740 752 1800 764 1846 C792 1896 870 1902 934 1852 C992 1802 1018 1742 1010 1700 C1000 1660 975 1642 953 1636 Q890 1680 822 1672 Z'), {}],
    ['soles', P('M454 1738 C530 1790 642 1785 690 1722 C706 1700 714 1675 712 1655 C728 1710 716 1766 682 1790 C620 1828 500 1806 455 1768 Z') + ' ' + P('M762 1820 C800 1872 870 1872 930 1822 C984 1776 1008 1725 1008 1690 C1022 1745 990 1815 936 1858 C870 1910 786 1900 764 1850 Z'), {}],
    ['arm', P('M500 956 C452 965 430 1010 412 1060 L270 1315 L246 1392 Q288 1422 332 1404 L364 1325 L505 1090 Z'), { g: 'limbs', l: P('M428 1040 Q455 1085 500 1080 M382 1120 Q410 1165 458 1168 M346 1180 Q375 1222 424 1226 M310 1245 Q340 1284 388 1282 M272 1312 Q310 1336 362 1328 M290 1352 L282 1400 M322 1356 L312 1402') }],
    ['body top', P('M490 932 L600 838 L1030 800 L1195 848 L918 1008 Z'), {}],
    ['body', P('M918 1008 L1195 848 L1186 1355 L893 1497 Z'), {}],
    ['body', P('M490 932 L918 1008 L893 1497 L497 1412 Z'), { l: rivets([[516, 962], [884, 1040], [521, 1400], [880, 1474]]) }],
    ['rust', blob(523, 1235, 17, 28, .4) + ' ' + blob(868, 1275, 15, 30, 1) + ' ' + blob(738, 1352, 32, 26, 0) + ' ' + blob(640, 1400, 24, 16, .6) + ' ' + blob(675, 1047, 13, 12, 0) + ' ' + blob(985, 1215, 19, 25, .3) + ' ' + blob(1010, 1375, 22, 20, .8) + ' ' + blob(1060, 862, 22, 12, .2), {}],
    ['neck', P('M672 870 L838 870 L838 905 L755 978 L672 966 Z'), { g: 'limbs', l: P('M757 890 L755 974') }],
    ['head', P('M500 540 L648 347 L1073 383 L915 568 Z'), {}],
    ['dish', P(oval(795, 462, 84, 48)), {}],
    ['antenna', P('M784 478 L806 462 L676 300 L654 316 Z') + ' ' + P('M786 462 L808 480 L992 318 L972 298 Z') + ' ' + P(oval(658, 298, 27, 27)) + ' ' + P(oval(984, 302, 27, 27)), {}],
    ['head', P('M915 568 L1073 383 L1070 725 L908 903 Z'), { g: 'head' }],
    ['rust', P('M1024 505 L1071 455 L1071 590 Q1050 600 1038 575 Q1046 540 1024 505 Z') + ' ' + P('M1042 665 L1070 640 L1070 724 L1034 762 Q1028 700 1042 665 Z'), {}],
    ['ear', P(oval(985, 622, 36, 50)), { g: 'dish', l: P(oval(985, 622, 12, 16)) }],
    ['head', P('M500 540 L915 568 L908 903 L503 872 Z'), { g: 'head', l: rivets([[524, 568], [888, 596], [524, 850], [884, 876]]) }],
    ['frames', P('M556 612 L640 613 L638 697 L558 696 Z') + ' ' + P('M781 631 L875 635 L875 719 L783 714 Z'), { face: rustyEyes }],
    ['bolt', P('M700 590 L752 592 L728 633 L746 636 L678 716 L696 664 L672 656 Z'), {}],
    ['plate', P('M598 732 L786 742 L783 830 L596 821 Z'), { face: rustyMouth }],
    ['button1', P(oval(555, 1008, 24, 24)), {}], ['button2', P(oval(555, 1068, 24, 24)), {}], ['button3', P(oval(555, 1128, 24, 24)), {}],
    ['heart', P(heart(822, 1096, 52)), {}],
    ['belly', P(oval(710, 1222, 78, 94)), { l: P('M640 1185 Q710 1205 780 1185 M634 1222 Q710 1242 786 1222 M640 1259 Q710 1279 780 1259') }],
    ['shoulder', P(oval(1047, 1058, 56, 66)), {}],
    ['arm', P('M1024 1050 C1040 985 1112 1000 1152 1066 C1202 1150 1208 1290 1172 1392 L1138 1462 C1110 1500 1050 1490 1044 1440 L1060 1405 C1108 1320 1116 1210 1090 1138 C1070 1105 1034 1110 1024 1050 Z'), { g: 'limbs', l: P('M1076 1098 Q1105 1050 1140 1052 M1096 1142 Q1135 1108 1180 1124 M1108 1198 Q1150 1180 1196 1196 M1106 1262 Q1150 1250 1196 1268 M1094 1330 Q1140 1326 1186 1348 M1060 1406 Q1110 1408 1154 1430 M1078 1440 L1074 1480 M1104 1446 L1102 1486') }],
  ] });
// the colours from the paper drawing, as paint-bucket fills
const ownPaint = (f, clean) => f.parts.map(([name, , o], r) => ({ k: 'fill', r, c: clean && name === 'rust' ? '#ffe38a' : f.paint[o.g || name] }));
