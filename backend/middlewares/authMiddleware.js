const jwt = require('jsonwebtoken');
require('dotenv').config();
module.exports = function(req,res,next){
  const header = req.headers['authorization'];
  const token = header && header.split(' ')[1];
  if(!token) return res.status(401).json({error:'No token'});
  try{
    const data = jwt.verify(token, process.env.JWT_SECRET || 'change_this_secret');
    req.user = data;
    next();
  }catch(e){
    return res.status(401).json({error:'Invalid token'});
  }
};
