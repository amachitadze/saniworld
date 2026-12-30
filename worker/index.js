import html from '../index.html';
import {exchange} from './rooms.js';
export default {
  fetch(req,env){
    const path=new URL(req.url).pathname;
    if(path==='/api/world')return exchange(req,env.DB);
    if(path==='/'||path==='/index.html')return new Response(html,{headers:{'Content-Type':'text/html;charset=UTF-8','Cache-Control':'no-store'}});
    return new Response('Not found',{status:404});
  }
};
