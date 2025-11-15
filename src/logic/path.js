export function interpolatePath(points, t){
  // Distance-based interpolation for consistent speed
  if(t<=0) return {x:points[0].x,y:points[0].y};
  if(t>=1) return {x:points[points.length-1].x,y:points[points.length-1].y};
  
  // Calculate segment lengths
  const segmentLengths = [];
  let totalLength = 0;
  for(let i=0; i<points.length-1; i++){
    const a = points[i], b = points[i+1];
    const len = Math.hypot(b.x-a.x, b.y-a.y);
    segmentLengths.push(len);
    totalLength += len;
  }
  
  // Find which segment we're on based on distance traveled
  const targetDistance = t * totalLength;
  let accumulatedDistance = 0;
  
  for(let i=0; i<segmentLengths.length; i++){
    const segmentLength = segmentLengths[i];
    if(accumulatedDistance + segmentLength >= targetDistance){
      // We're on this segment
      const distanceIntoSegment = targetDistance - accumulatedDistance;
      const localT = distanceIntoSegment / segmentLength;
      const a = points[i];
      const b = points[i+1];
      return { x: a.x + (b.x - a.x)*localT, y: a.y + (b.y - a.y)*localT };
    }
    accumulatedDistance += segmentLength;
  }
  
  // Fallback (shouldn't reach here)
  return {x:points[points.length-1].x, y:points[points.length-1].y};
}

export function drawPath(ctx, points){
  ctx.save();
  ctx.strokeStyle='#444'; ctx.lineWidth=28; ctx.lineJoin='round';
  ctx.beginPath();
  for(let i=0;i<points.length;i++){
    const p=points[i];
    if(i===0) ctx.moveTo(p.x,p.y); else ctx.lineTo(p.x,p.y);
  }
  ctx.stroke();
  ctx.restore();
}

export function computePathLength(points){
  let len = 0;
  for(let i=0;i<points.length-1;i++){
    const a = points[i], b = points[i+1];
    len += Math.hypot(b.x-a.x, b.y-a.y);
  }
  return Math.max(1, len);
}
