module.exports.isLoggedIn=(req,res,next)=>{
// console.log(req.user);

if (!req.isAuthenticated()){  //for checking user logging or not
  req.session.redirectUrl=req.originalUrl;
    req.flash("error","you must be logged in to create listing!");
    return res.redirect("/login");
  }
  next();

}

module.exports.saveRedirectUrl=(req,res,next)=>{
  if (req.session.redirectUrl){
    res.locals.redirectUrl=req.session.redirectUrl;
  }
  next();
};


// ✅ Middleware to validate listing data
module.exports.validateListing = (req, res, next) => {
  const { error } = listingSchema.validate(req.body);
  if (error) {
    const msg = error.details.map((el) => el.message).join(",");
    req.flash("error", msg);
    return res.redirect("back"); // You can also `throw new ExpressError(msg, 400);` if using custom errors
  }
  next();
};