// Six arrangements of three room keys. Order is composed by actual branch crossings.
const P = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]] as const;
export function memoryTurn(index:number,axis:0|1,delta:number):number{
 if(!Number.isInteger(index)||index<0||index>5||!Number.isInteger(delta)||(axis!==0&&axis!==1))throw Error('Invalid memory turn');
 let values:number[]=[...P[index]];
 const count=((delta%(axis===0?2:3))+(axis===0?2:3))%(axis===0?2:3);
 for(let i=0;i<count;i++)values=values.map(v=>axis===0?(v===0?1:v===1?0:2):(v+1)%3);
 return P.findIndex(p=>p.every((v,i)=>v===values[i]));
}
