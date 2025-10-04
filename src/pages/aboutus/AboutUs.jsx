import { useState } from "react";
import Button from "../../UI/Button";

export default function AboutUs() {
  const [isExpanded, setIsExpanded] = useState(false);

  const fullText = `Since its establishment in 2003, PartoTapRayan (PRT), through its pioneering Sensorino division, has been at the forefront of integrating artificial intelligence, machine learning, IoT, and advanced signal processing to provide innovative solutions in biology, water sciences, agriculture, and human health. Sensorino’s robust platform enables researchers and industries to collect, integrate, and analyze precise data for scientific research, health monitoring, disease prediction and treatment. With over 15 years of experience, more than 50 successful projects, and over 24 awards, Hesgarino is dedicated to fostering collaboration with the scientific community, guided by principles of continuous innovation, scientific integrity, social responsibility, and sustainable development through interdisciplinary AI-driven solutions.`;
  const maxLength = 200;
  const truncatedText = fullText.length > maxLength ? `${fullText.slice(0, maxLength)}` : fullText;

  return (
    <div className="w-full h-2/3 flex justify-center items-center p-8">
      <div className="space-y-12 max-w-5xl">
        {/* logo type */}
        <div className="w-1/2">
          <img src="/assets/logoType.png" alt="Logo type" className="w-45" />
        </div>
        {/* about us text */}
        <div className="bg-[#D9D9D9] p-8">
          <div className="text-2xl font-extrabold">"</div>

          <p>
            {isExpanded ? fullText : truncatedText}
            {fullText.length > maxLength && (
              <button
                type="button"
                className="cursor-pointer text-sm font-medium"
                onClick={() => setIsExpanded(!isExpanded)}>
                {isExpanded ? "... Less" : "... More"}
              </button>
            )}
          </p>

          <div className="text-2xl font-extrabold text-end">"</div>
        </div>

        {/* btns and copyright */}
        <div className="flex justify-between">
          <div className="flex gap-4">
            <Button varient="outline">
              <a href="mailto:Protop2010@gmail.com">Contact us</a>
            </Button>
            <Button varient="primary">
              <a href="https://partotaprayan.ir/" target="_blank">
                Visit Website
              </a>
            </Button>
          </div>
          <p className="text-xs font-medium">Copyright 2025 © PartoTapRayan.com</p>
        </div>

        {/* Social media icon */}
        <div className="flex items-center gap-4">
          <a href="https://www.instagram.com/partotaprayan?igsh=MXV1b2IyOTVyYXp5dQ==" target="_blank">
            <svg width="20" height="20" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M2.5 16.2875V18.75C2.5 25 5 27.5 11.25 27.5H18.75C25 27.5 27.5 25 27.5 18.75V11.25C27.5 5 25 2.5 18.75 2.5H11.25C5 2.5 2.5 5 2.5 11.25"
                stroke="#171717"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M15 19.375C17.4162 19.375 19.375 17.4162 19.375 15C19.375 12.5838 17.4162 10.625 15 10.625C12.5838 10.625 10.625 12.5838 10.625 15C10.625 17.4162 12.5838 19.375 15 19.375Z"
                stroke="#171717"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M22.0451 8.75H22.0596"
                stroke="#171717"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
          <a href="mailto:Protop2010@gmail.com" target="_blank">
            <svg width="22" height="22" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M29.3337 17.307V20.667C29.3337 25.3337 26.667 27.3337 22.667 27.3337H9.33366C5.33366 27.3337 2.66699 25.3337 2.66699 20.667V11.3337C2.66699 6.66699 5.33366 4.66699 9.33366 4.66699H22.667C26.667 4.66699 29.3337 6.66699 29.3337 11.3337"
                stroke="#171717"
                strokeWidth="2"
                strokeMiterlimit="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M22.6663 12L18.493 15.3333C17.1197 16.4267 14.8663 16.4267 13.493 15.3333L9.33301 12"
                stroke="#171717"
                strokeWidth="2"
                strokeMiterlimit="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}
