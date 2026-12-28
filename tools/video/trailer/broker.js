const a=require('aedes')(),h=require('http').createServer(),w=require('websocket-stream');w.createServer({server:h},a.handle);h.listen(8899,()=>console.log('ok'))
