import React from "react";
import Hero from "./Hero";
import PanchadhatuStrip from "./PanchadhatuStrip";
import Categories from "./Categories";
import NewArrival from "./NewArrivals";
import FestiveOffers from "./FestiveOffers";
import PromoBanner from "./PromoBanner";
import FeaturedProducts from "./FeaturedProducts";
import BestSeller from "./BestSeller";
import CounDown from "./Countdown";
import Testimonials from "./Testimonials";

const Home = () => {
  return (
    <main>
      <Hero />
      <PanchadhatuStrip />
      <Categories />
      <NewArrival />
      <PromoBanner />
      <FestiveOffers />
      <FeaturedProducts />
      <BestSeller />
      <CounDown />
      <Testimonials />
    </main>
  );
};

export default Home;
