const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listings.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema } = require("./schema.js");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));
app.engine("ejs", ejsMate);

main()
.then((res)=>{console.log("connected to database");})
.catch((err)=>{console.log(err);})

async function main(){
    await mongoose.connect("mongodb://127.0.0.1:27017/WanderLust");
}


app.get("/", (req,res) => {
    res.send("Hi! i am root");
});

const validateListing = (req,res,next) => {
    let {error} = listingSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400,  errMsg );
    }else{
        next(); 
    }
};

app.get("/listings", wrapAsync(async (req,res) => {
  const allListings = await Listing.find({});
  // console.log(allListings);
  res.render("listings/index.ejs", {allListings});
}));

app.get("/listings/new", (req,res) => {
    res.render("listings/new.ejs");
});
app.post("/listings",validateListing,  wrapAsync(async(req,res,next) => { 
    let newListing = new Listing(req.body.listing);
    await newListing.save();
    // OR
    // await Listing.insertMany({
    //     title:title,
    //     description:description,
    //     price:price,
    //     location:location,
    //     country:country
    // });
    res.redirect("/listings");
}));

app.get("/listings/:id/edit", wrapAsync(async (req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/edit.ejs", {listing} );
}));
app.put("/listings/:id",validateListing, wrapAsync(async (req,res) => {  
    let {id} = req.params;
    console.log(req.body.listing);
    await Listing.findByIdAndUpdate(id,req.body.listing);
    res.redirect(`/listings/${id}`); 
}));

app.delete("/listings/:id", wrapAsync(async (req,res) => {
    let {id} = req.params;
    let delListing = await Listing.findByIdAndDelete(id);
    console.log(delListing);
    res.redirect("/listings");
}));

app.get("/listings/:id", wrapAsync(async (req,res)=> {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    // console.log(listing); 
    res.render("listings/show.ejs", {listing});
}));


app.use((req,res,next) => {
    next(new ExpressError(404, "Page not found!"));
}); 

app.use((err,req,res,next) => {
    const { statusCode=500, message="something went wromg!" } = err;
    res.status(statusCode).render("error.ejs", {message});
});

app.listen(8080, ()=>{
    console.log("server listning at port 8080");
});
