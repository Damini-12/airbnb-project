const Listing = require("../models/listing");
const axios = require("axios");


module.exports.searchListings = async (req, res) => {
  const { location } = req.query;
    let listings;
    if (location && location.trim() !== "") {
      listings = await Listing.find({
        location: { $regex: location, $options: "i" } 
      });
    } else {
      listings = await Listing.find({});
    }

    if (listings.length === 0) {
      req.flash("error", "No destination found for this location!");
      return res.redirect("/listings");
    }

    res.render("listings/index.ejs", { allListings: listings });

};

module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", {allListings});
    }

module.exports.renderNewForm = async (req, res) => {
    res.render("listings/new.ejs");
    }

module.exports.showListing =async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id)
    .populate({
        path:"reviews",
    populate: {
        path:"author",
      },
    })
    .populate("owner");
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    console.log(listing);
    res.render("listings/show.ejs", {listing});
    }

module.exports.createListing = async (req,res) => {   
     let response = await axios.get("https://nominatim.openstreetmap.org/search", {
        params: {
            q: req.body.listing.location,
            format: "json",
            limit: 1
            },
            headers: {
            "User-Agent": "AirbnbClone/1.0 (your-email@gmail.com)"
            }
        });

        // console.log(response.data); 
        let lat = response.data[0].lat;
        let lng = response.data[0].lon;

    let url = req.file.path;
    let filename = req.file.filename;
    // console.log(url, filename);
    
    const newListing =  new Listing(req.body.listing);
    
    // console.log(req.user);
    newListing.owner = req.user._id;
    newListing.image = {url, filename};

    newListing.geometry = {
    type: "Point",
    coordinates: [parseFloat(lng), parseFloat(lat)]
    };

    let savedListing = await newListing.save();
    console.log(savedListing);

    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
    }

module.exports.renderEditForm = async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    let originalImageurl = listing.image.url;
    originalImageurl = originalImageurl.replace("/upload", "/upload/w_250");
    res.render("listings/edit.ejs", {listing, originalImageurl});
    }

module.exports.updateListing = async (req, res) => {
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id, {...req.body.listing});

    if(typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url, filename};
        await listing.save();
    }

    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
    }

module.exports.destroyListing = async (req, res) => {
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
    }