// A schematic profile for locating broad regions. It is not an anatomical reference.
export function drawProfile(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return;
  context.scale(2, 2);
  function shape(path, fill, stroke = '#537668', width = 2) {
    const outline = new Path2D(path);
    context.fillStyle = fill;
    context.strokeStyle = stroke;
    context.lineWidth = width;
    context.lineJoin = 'round';
    context.fill(outline);
    context.stroke(outline);
  }
  shape('M 245 233 L 256 190 C 305 149 314 93 277 55 C 235 10 158 17 126 51 C 112 67 111 78 108 89 L 76 108 Q 66 118 92 122 L 94 133 L 66 145 L 87 153 L 73 164 L 89 177 Q 96 200 130 197 L 159 194 L 173 233 Z', '#f4e5cb');
  shape('M 99 118 C 125 89 163 68 213 89 C 233 101 251 132 246 171 L 233 220 L 199 220 C 204 187 193 166 177 158 C 143 142 113 141 85 150 L 76 145 L 99 134 Z', '#fffdfa');
  shape('M 99 116 Q 134 71 191 73 Q 213 77 224 102 Q 176 86 99 116 Z', '#d4e6d7');
  shape('M 87 157 C 118 149 153 145 176 155 C 202 167 213 189 209 220 L 193 220 C 187 189 172 176 145 175 C 117 174 100 174 83 165 Z', '#dba48e', '#996654');
  shape('M 77 145 Q 94 136 108 143 L 92 152 Z', '#e6c3a8');
  shape('M 78 163 L 91 153 Q 109 153 104 160 L 85 168 Z', '#e6c3a8');
}
