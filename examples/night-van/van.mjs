// The night shift's outside broadcast van. Each unit is one physical pixel.
export const width = 64, height = 40, frames = 8, fps = 8
export function draw(frame, rect) {
  const ink = '172032', red = 'd43935', hot = 'ff7851', blue = '42718a'
  const paper = 'fff1be', aqua = '69ded5', dark = '193d56'
  const bounce = [0,0,0,-1,-2,-1,0,0][frame]
  const box = (x,y,w,h,color) => rect(x,y+bounce,w,h,color)
  const blocks = rows => rows.forEach(row => box(...row))
  // Shadow, chassis and wing mirrors.
  rect(6,36,50,2,'10112680')
  blocks([
    [7,24,48,10,ink],[5,16,37,15,ink],[7,14,36,3,ink],
    [8,13,29,1,ink],[43,16,3,3,ink],[45,18,3,3,ink],[47,20,3,4,ink],
    [49,22,3,4,ink],[51,24,4,2,ink],[54,25,2,6,ink],
    [6,16,36,14,red],[8,15,34,2,hot],[7,17,35,6,hot],
    [41,18,4,12,red],[45,21,2,9,red],[47,23,2,7,red],
    [48,25,5,5,red],[53,26,2,5,red],[5,28,51,2,paper],
    [4,30,6,2,blue],[51,30,6,2,blue],[52,30,5,1,paper],
    [36,17,8,9,ink],[43,19,2,7,ink],[45,21,2,5,ink],[47,23,2,3,ink],
    [37,18,5,7,dark],[42,20,2,5,dark],[44,22,2,3,dark],[46,24,2,1,dark],
    [41,18,1,2,aqua],[42,20,2,2,aqua],[44,22,2,2,aqua],
    [37,26,3,1,ink],[45,24,3,2,blue],[10,30,9,1,red],
    [9,17,24,10,ink],[10,18,22,8,dark],[25,28,9,2,hot],
    [5,24,2,3,'ce244e'],[52,26,3,2,paper],[51,27,1,2,paper],
    [56,26,4,2,'ffeb9166'],[60,25,3,4,'ffea891a'],
    [11,11,19,2,ink],[13,10,14,1,blue],[15,9,11,1,paper],
    [17,6,2,4,ink],[15,4,2,4,ink],[13,3,2,2,ink],
    [21,8,2,2,dark],[22,7,2,2,dark],[23,6,2,2,dark],
    [31,11,7,3,ink],[32,10,5,3,frame%4 < 2 ? aqua : blue],
    [33,10,2,2,paper],
  ])
  // Radio meter and trailing streaks scroll independently of the suspension.
  const bars = [2,3,6,4,2,4,7,3,2,5]
  for(let i=0;i<10;i++) {
    const h = bars[(i+frame)%bars.length]
    box(11+2*i,22-Math.floor(h/2),1,h,i===4 ? hot : aqua)
  }
  if(frame%4 < 2) blocks([[30,8,1,2,aqua],[38,8,1,2,aqua],[34,6,1,2,aqua]])
  for(let i=0;i<3;i++) {
    const x = (frame*3+i*5)%8
    if(x<5) rect(0,19+5*i,5-x,1,aqua)
  }
  for(const x of [16,44]) {
    rect(x-4,29,9,8,ink)
    rect(x-3,28,7,10,ink)
    rect(x-5,31,11,4,ink)
    rect(x-3,30,7,5,dark)
    rect(x-2,30,5,6,blue)
    rect(x-1,32,3,2,paper)
    const dx=[0,2,2,2,0,-2,-2,-2]
    const dy=[-3,-2,0,2,2,2,0,-2]
    rect(x+dx[frame],33+dy[frame],1,1,aqua)
  }
}
