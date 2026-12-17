// A stable id keeps each story's progress independent of its display order.
// For a new public chapter, give it a URL (relative paths are supported) and its own id.
window.chashanScenes = [
  {id:'eighth', name:'第八层 · 空名册', location:'图书馆', time:'23:58', image:'hall',
   url:location.protocol==='file:'?'../v4/play.html?from=memoir':'../v4/?from=memoir&v=4.6.0',
   intro:'闭馆广播响过，电梯停在了不存在的第八层。门外传来两声轻敲。你还记得那个暗号吗？'},
  {id:'phone',name:'雨夜来电',location:'值班室',time:'00:07',image:'phone',url:'',
   intro:'那部电话早就拆了线。每逢下雨，它还是会响起来。听筒那头，有人在念明天的值班表。'},
  {id:'seat',name:'最后一排',location:'通宵自习室',time:'02:16',image:'green',url:'',
   intro:'最后一排的台灯还亮着。摊开的笔记上，多了一行你明早才会写下的字。'}
];
