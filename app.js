if (process.env.NODE_ENV !="production"){
 require('dotenv').config();
}
 console.log(process.env.SECRET);

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate=require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError=require("./utils/ExpressError.js");
const {listingSchema, reviewSchema}= require("./schema.js");
const Review = require("./models/review.js");

const session=require("express-session");
const MongoStore = require('connect-mongo');
const User=require("./models/user.js");

const listingRouter=require("./routes/listing.js");
const userRouter=require("./routes/user.js");

const flash=require("connect-flash");

const passport=require("passport");
const LocalStrategy=require("passport-local");

const reviewRoutes = require("./routes/review");
app.use("/listings/:id/review", reviewRoutes);


const dbUrl=process.env.ATLASDB_URL;

main()
.then(()=>{
    console.log("connected to db");
})
.catch(err => console.log(err));
async function main() {
  await mongoose.connect(dbUrl);

}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

const store=MongoStore.create({
  mongoUrl:dbUrl,
  crypto:{
    secret: process.env.SECRET,
  },
  touchAfter: 24*3600,
});

store.on("error",()=>{
  console.log("ERROR in Mongo Session store",err);
});

const sessionOptions={
  store,
    secret: process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
      expires:Date.now()+7*24*60*60*1000,
      maxAge:7*24*60*60*1000,
      httpOnly:true,

    }

};


app.use(session(sessionOptions));
app.use(flash());


// passport implement
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate())); 

passport.serializeUser(User.serializeUser()); // serialize user info
passport.deserializeUser(User.deserializeUser());   // remove user info


app.use((req,res,next)=>{
  res.locals.success=req.flash("success");
  res.locals.error=req.flash("error");
  res.locals.currUser=req.user;
  // console.log(res.success);
  next();
});


// reviews 
// post route
app.post("/listings/:id/review", async(req,res)=>{
  let listing=await Listing.findById(req.params.id);
  let newReview = new Review (req.body.Review);

  listing.reviews.push(newReview);
  await newReview.save();
  await listing.save();

  res.redirect(`/listings/${listing._id}`);
});


// Mount the listing router
app.use("/", listingRouter);
app.use("/",userRouter);


app.listen(8080,()=>{
    console.log("server is listening to port 8080");
});


