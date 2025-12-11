const userModel = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
module.exports = {
  register: async (req,res)=>{
    try{
      const {name,email,password,role,phone}=req.body;
      if(!name||!email||!password||!role) return res.status(400).json({error:'Missing fields'});
      const exists = await userModel.findByEmail(email);
      if(exists) return res.status(400).json({error:'Email exists'});
      const hashed = await bcrypt.hash(password,10);
      const id = await userModel.create({name,email,password,role,phone});
      res.json({user_id:id});
    }catch(e){console.error(e);res.status(500).json({error:'Server error'});}
  },
  login: async (req,res)=>{
    try{
      const {email,password}=req.body;
      const user = await userModel.findByEmail(email);
      if(!user) return res.status(400).json({error:'Invalid credentials'});
      const ok = password === user.password;
      if(!ok) return res.status(400).json({error:'Invalid credentials'});
      const token = jwt.sign({user_id:user.user_id,role:user.role,name:user.name}, process.env.JWT_SECRET || 'change_this_secret',{expiresIn:'8h'});
      res.json({token,user:{user_id:user.user_id,name:user.name,role:user.role}});
    }catch(e){console.error(e);res.status(500).json({error:'Server error'});}
  }
};
