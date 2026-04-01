import Footer from '@/components/sheard/Footer';
import Navbar from '@/components/sheard/Navbar';
import TopHeader from '@/components/sheard/TopHeader';
import ChatBot from '@/components/sheard/ChatBot';
import VoiceAssistant from '@/components/sheard/VoiceAssistant';
import FloatingSeminarButton from '@/components/sheard/FloatingSeminarButton';
import FloatingLanguageButton from '@/components/sheard/FloatingLanguageButton';
import IntroWrapper from '@/components/IntroWrapper';
import React from 'react';

const mainLayout = ({ children }) => {
    return (
        <>
            <IntroWrapper>
                <div>
                    <TopHeader></TopHeader>
                    <Navbar></Navbar>
                    {children}
                    <Footer></Footer>
                </div>
            </IntroWrapper>
            {/* These buttons must be outside IntroWrapper because IntroWrapper uses transform, which breaks fixed positioning */}
            <ChatBot />
            <VoiceAssistant />
            <FloatingSeminarButton />
            <FloatingLanguageButton />
        </>
    );
};

export default mainLayout;