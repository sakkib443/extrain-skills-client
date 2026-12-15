import Footer from '@/components/sheard/Footer';
import Navbar from '@/components/sheard/Navbar';
import TopHeader from '@/components/sheard/TopHeader';
import ChatBot from '@/components/sheard/ChatBotGate';

import FloatingLanguageButton from '@/components/sheard/FloatingLanguageButton';
import IntroWrapper from '@/components/IntroWrapper';
import React from 'react';

const mainLayout = ({ children }) => {
    return (
        <IntroWrapper
            floating={
                <>
                    <ChatBot />
                    <FloatingLanguageButton />
                </>
            }
        >
            <div>
                <TopHeader></TopHeader>
                <Navbar></Navbar>
                {children}
                <Footer></Footer>
            </div>
        </IntroWrapper>
    );
};

export default mainLayout;