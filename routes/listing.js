
const express = require("express");
const router = express.Router();

const Listing = require("../models/listing.js");
const wrapAsync=require("../utils/wrapAsync.js");

const {listingSchema, validate}= require("../schema.js");
const {isLoggedIn}= require("../middleware.js");

const listingController=require("../controllers/listings.js");
const { validateListing } = require("../middleware");

const multer  = require('multer')
const {storage} = require("../cloudConfig.js");
const upload = multer({ storage})




//Index Route
router
.route("/listings")
.get( wrapAsync(listingController.index))
.post(
  isLoggedIn,
  validateListing,
  upload.single('listing[image]'),
  wrapAsync(listingController.createListing)
);




//New Route
router.get("/listings/new", isLoggedIn , listingController.renderNewForm
);

//Show Route
router.get("/listings/:id",listingController.showListing);

//Create Route
router.post("/listings", 
  isLoggedIn , listingController.createListing
  );

//Edit Route
router.get("/listings/:id/edit",isLoggedIn ,listingController.renderEditForm);

//Update Route
router.put("/listings/:id",
  isLoggedIn ,
  upload.single('listing[image]'),
  listingController.UpdateListing);

//Delete Route
router.delete("/listings/:id" ,isLoggedIn ,listingController.destroyListing);

const Review = require("../models/review.js"); // Make sure this is imported

router.post("/listings/:id/review", async (req, res) => {
  let listing = await Listing.findById(req.params.id);
  let newReview = new Review(req.body.review); // ✅ FIXED here

  listing.reviews.push(newReview); // also make sure 'reviews' is the correct field name in your schema
  await newReview.save();
  await listing.save();

  res.redirect(`/listings/${listing._id}`);
 });



// app.post("/listings/:id/review", async(req,res)=>{
//   let listing=await Listing.findById(req.params.id);
//   let newReview = new Review (req.body.review);

//   listing.review.push(newReview);
//   await newReview.save();
//   await listing.save();

//   res.redirect(`/listings/${listing._id}`);
//   // await newReview.save();
//   // await listing.save();

//   // res.redirect(`/listings/${listing._id}`);
// });

module.exports=router;

