const mongoose=require("mongoose");
const Schema=mongoose.Schema;
const express=require("express");
const review = require("./review");
const app = express();


const listingSchema=new Schema({
    title:{
    type:String,
    required:true,
    },
    description:String,
    image:{
        url: String,
        filename: String,
        
    },
    price:Number,
    location:String,
    country:String,
    reviews:[
        {
            type:Schema.Types.ObjectId,
            ref:"Review",
        },
    ],

    // Owner:{
    //     type:Schema.Types.ObjectId,
    //     ref:"User",
    // }
});

const Listing =mongoose.model("Listing",listingSchema);
module.exports=Listing;

