
import {v2 as cloudinary} from "cloudinary"
import fs from "fs"

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
})


const uploadOnCloudinary = async (localfilepath)=>{
        try {
            if (!localfilepath)return null;
            //upload the file on cloudinary
            const response = await cloudinary.uploader.upload(localfilepath,{
                resource_type:"auto"
            })
            //file is uploaded...
            // console.log("File is uploaded Successfully!",response.url);
            // return response;
            fs.unlinkSync(localfilepath)
            return response;
        } catch (error) {
            fs.unlinkSync(localfilepath); //remove the file from the localstorage
            return null;
        }
}

export {uploadOnCloudinary} 