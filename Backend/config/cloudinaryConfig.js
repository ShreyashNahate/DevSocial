const cloudinary = require("cloudinary").v2;
require('dotenv').config();

cloudinary.config({
    cloud_name: "dnkmgwofl",
    api_key: "794666464781926",
    api_secret: "JD7Y1kWFX2lV8Fht3dYgg1OjOc4",
  });


  
module.exports = cloudinary;