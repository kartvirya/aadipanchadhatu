"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";

interface ContentBlock {
  id: string;
  identifier: string;
  title: string;
  content: string;
  contentType: string;
  isActive: boolean;
}

const Newsletter = () => {
  const [content, setContent] = useState<ContentBlock | null>(null);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchNewsletterContent = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/v1/cms/content-blocks?identifier=newsletter-section');
        const data = await response.json();
        
        if (data.success && data.data.contentBlocks.length > 0) {
          setContent(data.data.contentBlocks[0]);
        }
      } catch (error) {
        console.error('Error fetching newsletter content:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNewsletterContent();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');

    try {
      const response = await fetch('/api/v1/newsletter/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage('Successfully subscribed to newsletter!');
        setEmail('');
      } else {
        setMessage(data.message || 'Failed to subscribe');
      }
    } catch (error) {
      setMessage('Failed to subscribe. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getContentData = () => {
    if (content?.contentType === 'json') {
      try {
        return JSON.parse(content.content);
      } catch {
        return {};
      }
    }
    return {};
  };

  const contentData = getContentData();
  const defaultTitle = "Don't Miss Out Latest Trends & Offers";
  const defaultDescription = "Register to receive news about the latest offers & discount codes";
  const defaultBgImage = "/images/shapes/newsletter-bg.jpg";

  if (loading) {
    return (
      <section className="overflow-hidden">
        <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
          <div className="relative z-1 overflow-hidden rounded-xl animate-pulse">
            <div className="bg-gray-200 h-48 rounded-xl"></div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="overflow-hidden">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        <div className="relative z-1 overflow-hidden rounded-xl">
          <Image
            src={contentData.backgroundImage || defaultBgImage}
            alt="background illustration"
            className="absolute -z-1 w-full h-full left-0 top-0 rounded-xl object-cover"
            width={1170}
            height={200}
          />
          <div className="absolute -z-1 max-w-[523px] max-h-[243px] w-full h-full right-0 top-0 bg-gradient-1"></div>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 px-4 sm:px-7.5 xl:pl-12.5 xl:pr-14 py-11">
            <div className="max-w-[491px] w-full">
              <h2 className="max-w-[399px] text-white font-bold text-lg sm:text-xl xl:text-heading-4 mb-3">
                {contentData.title || content?.title || defaultTitle}
              </h2>
              <p className="text-white">
                {contentData.description || content?.content || defaultDescription}
              </p>
            </div>

            <div className="max-w-[477px] w-full">
              <form onSubmit={handleSubmit}>
                <div className="flex flex-col sm:flex-row gap-4">
                  <input
                    type="email"
                    name="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={contentData.placeholder || "Enter your email"}
                    className="w-full bg-gray-1 border border-gray-3 outline-none rounded-md placeholder:text-dark-4 py-3 px-5"
                    required
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex justify-center py-3 px-7 text-white bg-blue font-medium rounded-md ease-out duration-200 hover:bg-blue-dark disabled:opacity-50"
                  >
                    {submitting ? 'Subscribing...' : (contentData.buttonText || 'Subscribe')}
                  </button>
                </div>
                
                {message && (
                  <p className={`mt-3 text-sm ${message.includes('Success') ? 'text-green-600' : 'text-red-600'}`}>
                    {message}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;