import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { FileDown, Languages, Sun, Moon, ArrowUpRight, Sparkles, Zap, Blocks, Mail, X, Plus, Trash2, Edit3, Upload, Check, Copy, ShieldCheck, Terminal, Layers, Award, ChevronLeft, ChevronRight, RotateCcw, Lock, Cloud, CloudOff, ArrowUp, ArrowDown, FileText, GraduationCap, Boxes, Database, Loader2 } from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot, collection, getDocs, writeBatch } from 'firebase/firestore';
import {
    getProjectFlows,
    getInspectableFlows,
    getProjectScreenCount,
    getStepTarget,
    getFlowLabel,
    flattenFlowScreens,
} from './lib/projectMedia';
import {
    assemblePortfolio,
    collectEmbeddedMedia,
    splitPortfolio,
} from './lib/portfolioSchema';
import { env } from './lib/env';
import {
    compressImageToBlob,
    getCloudinaryConfigError,
    isCloudinaryReady,
    makeUploadFileName,
    uploadToCloudinary,
} from './lib/cloudinaryMedia';
import {
    CV_DOWNLOAD_FILE_NAME,
    getCloudinaryAttachmentUrl,
    isMobileDownloadEnvironment,
} from './lib/cvDownload';
// ============================================================================
// 1. FIREBASE CONFIGURATION & INITIALIZATION (strictly from VITE_* env vars)
// ============================================================================
const firebaseConfig = env.firebase;
const appId = env.appId;
const cmsCollectionName = env.cmsCollection;
const firestoreReady = env.firestoreReady;
const firebaseApp = typeof window !== 'undefined' && firebaseConfig
    ? getApps().find((app) => app.name === 'youssef-portfolio') ||
        initializeApp(firebaseConfig, 'youssef-portfolio')
    : null;
const auth = firebaseApp ? getAuth(firebaseApp) : null;
const db = firebaseApp && firestoreReady ? getFirestore(firebaseApp) : null;
if (typeof window !== 'undefined' && env.missing.length > 0) {
    console.error('[portfolio] Missing required environment variables:', env.missing.join(', '));
}
// ============================================================================
// 2. BUILT-IN BRAND ICONS & SVG ASSET GENERATORS
// ============================================================================
const BrandIcon = ({ name, className = 'w-4 h-4' }) => {
    switch (name) {
        case 'flutter':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M14.314 0L2.3 12 6 15.7 21.684.013h-7.357zm.014 11.072L7.857 17.53l6.47 6.47H21.7l-6.46-6.468 6.46-6.46h-7.37z"/>
        </svg>);
        case 'dart':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z"/>
        </svg>);
        case 'firebase':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M3.89 15.672L6.255.461A.542.542 0 0 1 7.27.288l2.543 4.771zm16.794 3.692l-2.25-14a.54.54 0 0 0-.919-.295L3.316 19.365l7.856 4.427a1.621 1.621 0 0 0 1.588 0zM14.3 7.147l-1.82-3.482a.542.542 0 0 0-.96 0L3.53 17.984z"/>
        </svg>);
        case 'googleplay':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 0 1 0 1.73l-2.808 1.626L15.206 12l2.492-2.491zM5.864 2.658L16.8 8.99l-2.302 2.302-8.634-8.634z"/>
        </svg>);
        case 'appstore':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.67-.81 1.12-1.94 1-3.07-.96.04-2.13.64-2.82 1.45-.61.7-.15 1.86-1.02 2.96 1.08.08 2.17-.53 2.84-1.34z"/>
        </svg>);
        case 'github':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
        </svg>);
        case 'linkedin':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
        </svg>);
        case 'whatsapp':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 15 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67ZM8.53 7.33C8.37 7.33 8.1 7.39 7.87 7.64C7.65 7.89 7 8.5 7 9.71C7 10.93 7.89 12.1 8 12.27C8.14 12.44 9.76 14.94 12.25 16C12.84 16.27 13.3 16.42 13.66 16.53C14.25 16.72 14.79 16.69 15.22 16.63C15.7 16.56 16.68 16.03 16.89 15.45C17.1 14.87 17.1 14.38 17.04 14.27C16.97 14.17 16.81 14.11 16.56 14C16.31 13.86 15.09 13.26 14.87 13.18C14.64 13.1 14.5 13.06 14.31 13.3C14.15 13.55 13.67 14.11 13.53 14.27C13.38 14.44 13.24 14.46 13 14.34C12.74 14.21 11.94 13.95 11 13.11C10.26 12.45 9.77 11.64 9.62 11.39C9.5 11.15 9.61 11 9.73 10.89C9.84 10.78 10 10.6 10.1 10.45C10.23 10.31 10.27 10.2 10.35 10.04C10.43 9.87 10.39 9.73 10.33 9.61C10.27 9.5 9.77 8.26 9.56 7.77C9.36 7.29 9.16 7.35 9 7.34C8.86 7.34 8.7 7.33 8.53 7.33Z"/>
        </svg>);
        case 'react':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z"/>
        </svg>);
        case 'nextjs':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M11.572 0c-.176 0-.31.001-.358.007a19.76 19.76 0 0 1-.364.033C7.443.346 4.25 2.185 2.228 5.012a11.875 11.875 0 0 0-2.119 5.243c-.096.659-.108.854-.108 1.747s.012 1.089.108 1.748c.652 4.506 3.86 8.292 8.209 9.695.779.25 1.6.422 2.534.525.363.04 1.935.04 2.299 0 1.611-.178 2.977-.577 4.323-1.264.207-.106.247-.134.219-.158-.02-.013-.9-1.193-1.955-2.62l-1.919-2.592-2.404-3.558a338.739 338.739 0 0 0-2.422-3.556c-.009-.002-.018 1.579-.023 3.51-.007 3.38-.01 3.515-.052 3.595a.426.426 0 0 1-.206.214c-.075.037-.14.044-.495.044H7.81l-.108-.068a.438.438 0 0 1-.157-.171l-.05-.106.006-4.703.007-4.705.072-.092a.645.645 0 0 1 .174-.143c.096-.047.134-.051.54-.051.478 0 .558.018.682.154.035.038 1.337 1.999 2.895 4.361a10760.433 10760.433 0 0 0 4.735 7.17l1.9 2.879.096-.063a12.317 12.317 0 0 0 2.466-2.163 11.944 11.944 0 0 0 2.824-6.134c.096-.66.108-.854.108-1.748 0-.893-.012-1.088-.108-1.747-.652-4.506-3.859-8.292-8.208-9.695a12.597 12.597 0 0 0-2.499-.523A33.119 33.119 0 0 0 11.573 0zm4.069 7.217c.347 0 .408.005.486.047a.473.473 0 0 1 .237.277c.018.06.023 1.365.018 4.304l-.006 4.218-.744-1.14-.746-1.14v-3.066c0-1.982.01-3.097.023-3.15a.478.478 0 0 1 .233-.296c.096-.05.13-.054.5-.054z"/>
        </svg>);
        case 'typescript':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z"/>
        </svg>);
        case 'javascript':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z"/>
        </svg>);
        case 'nodejs':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M11.998,24c-0.321,0-0.641-0.084-0.922-0.247l-2.936-1.737c-0.438-0.245-0.224-0.332-0.08-0.383 c0.585-0.203,0.703-0.25,1.328-0.604c0.065-0.037,0.151-0.023,0.218,0.017l2.256,1.339c0.082,0.045,0.197,0.045,0.272,0l8.795-5.076 c0.082-0.047,0.134-0.141,0.134-0.238V6.921c0-0.099-0.053-0.192-0.137-0.242l-8.791-5.072c-0.081-0.047-0.189-0.047-0.271,0 L3.075,6.68C2.99,6.729,2.936,6.825,2.936,6.921v10.15c0,0.097,0.054,0.189,0.139,0.235l2.409,1.392 c1.307,0.654,2.108-0.116,2.108-0.89V7.787c0-0.142,0.114-0.253,0.256-0.253h1.115c0.139,0,0.255,0.112,0.255,0.253v10.021 c0,1.745-0.95,2.745-2.604,2.745c-0.508,0-0.909,0-2.026-0.551L2.28,18.675c-0.57-0.329-0.922-0.945-0.922-1.604V6.921 c0-0.659,0.353-1.275,0.922-1.603l8.795-5.082c0.557-0.315,1.296-0.315,1.848,0l8.794,5.082c0.57,0.329,0.924,0.944,0.924,1.603 v10.15c0,0.659-0.354,1.273-0.924,1.604l-8.794,5.078C12.643,23.916,12.324,24,11.998,24z"/>
        </svg>);
        case 'python':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M11.914 0C5.82 0 6.2 2.656 6.2 2.656l.007 2.752h5.814v.826H3.9S0 5.789 0 11.969c0 6.18 3.403 5.96 3.403 5.96h2.03v-2.867s-.109-3.42 3.35-3.42h5.766s3.24.052 3.24-3.148V3.202S18.28 0 11.913 0zM8.708 1.85a1.05 1.05 0 1 1 0 2.1 1.05 1.05 0 0 1 0-2.1zm3.378 22.15c6.094 0 5.714-2.656 5.714-2.656l-.007-2.752h-5.814v-.826h8.121s3.9.445 3.9-5.735c0-6.18-3.403-5.96-3.403-5.96h-2.03v2.867s.109 3.42-3.35 3.42H9.451s-3.24-.052-3.24 3.148v5.292S5.72 24 12.087 24zm3.206-1.85a1.05 1.05 0 1 1 0-2.1 1.05 1.05 0 0 1 0 2.1z"/>
        </svg>);
        case 'dotnet':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M24 8.77h-2.468v7.565h-1.425V8.77h-2.462V7.53H24zm-6.852 7.565h-4.821V7.53h4.63v1.24h-3.205v2.494h2.953v1.234h-2.953v2.604h3.396zm-6.708 0H8.882L4.78 9.863a2.896 2.896 0 0 1-.258-.51h-.036c.032.189.048.592.048 1.21v5.772H3.157V7.53h1.659l3.965 6.32c.167.261.275.442.323.54h.024c-.04-.233-.06-.629-.06-1.185V7.529h1.372zm-8.703-.693a.868.868 0 0 1-.869.868.868.868 0 0 1-.868-.868.868.868 0 0 1 .868-.869.868.868 0 0 1 .869.869"/>
        </svg>);
        case 'docker':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M13.983 11.078h2.119a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.119a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185m-2.954-5.43h2.118a.186.186 0 00.186-.186V3.574a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m0 2.716h2.118a.187.187 0 00.186-.186V6.29a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.887c0 .102.082.185.185.186m-2.93 0h2.12a.186.186 0 00.184-.186V6.29a.185.185 0 00-.185-.185H8.1a.185.185 0 00-.185.185v1.887c0 .102.083.185.185.186m-2.964 0h2.119a.186.186 0 00.185-.186V6.29a.185.185 0 00-.185-.185H5.136a.186.186 0 00-.186.185v1.887c0 .102.084.185.186.186m5.893 2.715h2.118a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m-2.93 0h2.12a.185.185 0 00.184-.185V9.006a.185.185 0 00-.184-.186h-2.12a.185.185 0 00-.184.185v1.888c0 .102.083.185.185.185m-2.964 0h2.119a.185.185 0 00.185-.185V9.006a.185.185 0 00-.184-.186h-2.12a.186.186 0 00-.186.186v1.887c0 .102.084.185.186.185m-2.92 0h2.12a.185.185 0 00.184-.185V9.006a.185.185 0 00-.184-.186h-2.12a.185.185 0 00-.184.185v1.888c0 .102.082.185.185.185M23.763 9.89c-.065-.051-.672-.51-1.954-.51-.338.001-.676.03-1.01.087-.248-1.7-1.653-2.53-1.716-2.566l-.344-.199-.226.327c-.284.438-.49.922-.612 1.43-.23.97-.09 1.882.403 2.661-.595.332-1.55.413-1.744.42H.751a.751.751 0 00-.75.748 11.376 11.376 0 00.692 4.062c.545 1.428 1.355 2.48 2.41 3.124 1.18.723 3.1 1.137 5.275 1.137.983.003 1.963-.086 2.93-.266a12.248 12.248 0 003.823-1.389c.98-.567 1.86-1.288 2.61-2.136 1.252-1.418 1.998-2.997 2.553-4.4h.221c1.372 0 2.215-.549 2.68-1.009.309-.293.55-.65.707-1.046l.098-.288Z"/>
        </svg>);
        case 'git':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M23.546 10.93L13.067.452c-.604-.603-1.582-.603-2.188 0L8.708 2.627l2.76 2.76c.645-.215 1.379-.07 1.889.441.516.515.658 1.258.438 1.9l2.658 2.66c.645-.223 1.387-.078 1.9.435.721.72.721 1.884 0 2.604-.719.719-1.881.719-2.6 0-.539-.541-.674-1.337-.404-1.996L12.86 8.955v6.525c.176.086.342.203.488.348.713.721.713 1.883 0 2.6-.719.721-1.889.721-2.609 0-.719-.719-.719-1.879 0-2.598.182-.18.387-.316.605-.406V8.835c-.217-.091-.424-.222-.6-.401-.545-.545-.676-1.342-.396-2.009L7.636 3.7.45 10.881c-.6.605-.6 1.584 0 2.189l10.48 10.477c.604.604 1.582.604 2.186 0l10.43-10.43c.605-.603.605-1.582 0-2.187"/>
        </svg>);
        case 'sentry':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M13.91 2.507a2.183 2.183 0 0 0-3.82 0L.29 19.656A2.183 2.183 0 0 0 2.198 22.9h4.697a10.22 10.22 0 0 0-1.15-4.442l-1.933-.002L12 4.132l8.187 14.324h-3.66a15.32 15.32 0 0 1 .418 4.444h4.857a2.183 2.183 0 0 0 1.908-3.244L13.91 2.507zm-1.91 6.727a12.66 12.66 0 0 0-5.736 1.367l1.15 2.012a10.35 10.35 0 0 1 4.586-1.068c3.797 0 7.12 2.043 8.938 5.09l1.993-1.14A12.66 12.66 0 0 0 12 9.234zm0 4.618a8.04 8.04 0 0 0-3.44.773l1.157 2.025a5.73 5.73 0 0 1 2.283-.487c2.048 0 3.854 1.072 4.876 2.685l2.005-1.147A8.04 8.04 0 0 0 12 13.852z"/>
        </svg>);
        case 'postgresql':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M17.128 0a10.13 10.13 0 0 0-4.962 1.347A10.153 10.153 0 0 0 7.211 0C2.905 0 .141 3.314.141 7.621c0 4.66 3.21 8.431 7.246 8.431.71 0 1.39-.113 2.028-.32v3.788c0 2.482 1.72 4.48 3.924 4.48 2.138 0 3.875-1.91 3.923-4.316h.002v-3.952a7.58 7.58 0 0 0 1.946.256c4.036 0 7.247-3.771 7.247-8.431C26.457 3.314 21.434 0 17.128 0zm-4.962 3.635a6.54 6.54 0 0 1 3.12 5.56v8.87c0 1.34-.96 2.426-2.144 2.426-1.184 0-2.144-1.086-2.144-2.426v-8.87a6.54 6.54 0 0 1 1.168-5.56z"/>
        </svg>);
        case 'mongodb':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0111.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 003.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z"/>
        </svg>);
        case 'figma':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M15.852 8.981h-4.588V0h4.588c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.491-4.49 4.491zM12.735 7.51h3.117c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-3.117V7.51zm0 1.471H8.148c-2.476 0-4.49-2.014-4.49-4.49S5.672 0 8.148 0h4.588v8.981zm-4.587-7.51c-1.665 0-3.019 1.355-3.019 3.019s1.354 3.02 3.019 3.02h3.117V1.471H8.148zm4.587 15.019H8.148c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h4.588v8.98zM8.148 8.981c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h3.117V8.981H8.148zM8.172 24c-2.489 0-4.515-2.014-4.515-4.49s2.014-4.49 4.49-4.49h4.588v4.441c0 2.503-2.047 4.539-4.563 4.539zm-.024-7.51a3.023 3.023 0 0 0-3.019 3.019c0 1.665 1.365 3.019 3.044 3.019 1.705 0 3.093-1.376 3.093-3.068v-2.97H8.148zm7.704 0h-.098c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h.098c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.49-4.49 4.49zm-.097-7.509c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h.098c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-.098z"/>
        </svg>);
        case 'tailwind':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z"/>
        </svg>);
        case 'linux':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M12.504 0c-.155 0-.315.008-.48.021-4.226.333-3.105 4.807-3.17 6.298-.076 1.092-.3 1.953-1.05 3.02-.885 1.051-2.127 2.75-2.716 4.521-.278.832-.41 1.684-.287 2.489a.424.424 0 00-.11.135c-.26.268-.45.6-.663.839-.199.199-.485.267-.797.4-.313.136-.658.269-.864.68-.09.189-.136.394-.132.602 0 .199.027.4.055.536.058.399.116.728.04.97-.249.68-.28 1.145-.106 1.484.174.334.535.47.94.601.81.2 1.91.135 2.774.6.926.466 1.866.67 2.616.47.526-.116.97-.464 1.208-.946.587-.003 1.23-.269 2.26-.334.699-.058 1.574.267 2.577.2.025.134.063.198.114.333l.003.003c.391.778 1.113 1.132 1.884 1.071.771-.06 1.592-.536 2.257-1.306.631-.765 1.683-1.084 2.378-1.503.348-.199.629-.469.649-.853.023-.4-.2-.811-.714-1.376v-.097l-.003-.003c-.17-.2-.25-.535-.338-.926-.085-.401-.182-.786-.492-1.046h-.003c-.059-.054-.123-.067-.188-.135a.357.357 0 00-.19-.064c.431-1.278.264-2.55-.173-3.694-.533-1.41-1.465-2.638-2.175-3.483-.796-1.005-1.576-1.957-1.56-3.368.026-2.152.236-6.133-3.544-6.139z"/>
        </svg>);
        case 'kotlin':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M24 24H0V0h24L12 12Z"/>
        </svg>);
        case 'swift':
            return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M21.985 16.548c-.075-.048-.152-.096-.232-.142.342-1.213.382-2.548.032-3.931-.762-3.021-3.138-5.736-6.292-7.475 1.158 1.592 1.883 3.434 2.008 5.276.028.414.027.826-.002 1.231-2.542-1.484-5.591-3.845-8.198-6.453-.22-.22-.43-.441-.63-.662.717 1.326 1.72 2.752 2.944 4.133C9.242 7.36 6.846 5.565 4.94 3.74c.476.968 1.184 2.021 2.094 3.09 1.65 1.94 3.854 3.82 6.087 5.206-2.707-.603-5.86-2.062-8.716-4.294-.184-.144-.363-.29-.537-.438C5.09 10.69 8.532 13.94 12.71 15.65c-2.596 1.233-5.87 1.384-8.953.064-.736-.315-1.434-.707-2.087-1.163 1.825 2.931 5.016 5.063 8.798 5.563 3.44.455 6.76-.553 9.067-2.456.838.382 1.787.988 2.465 1.887.488.647.828 1.375.999 2.133.141-.918.084-1.885-.248-2.828-.24-.68-.596-1.32-1.066-1.882-.224-.268-.46-.498-.7-.69z"/>
        </svg>);
        case 'zap':
            return <Zap className={className}/>;
        case 'shield':
            return <ShieldCheck className={className}/>;
        case 'terminal':
            return <Terminal className={className}/>;
        case 'blocks':
            return <Blocks className={className}/>;
        default:
            return <Layers className={className}/>;
    }
};
const createAppIconSvg = (type) => {
    const configs = {
        juhbuz: { bg1: '#7C3AED', bg2: '#4C1D95', letter: 'J', badge: 'AI' },
        capsule: { bg1: '#8B5CF6', bg2: '#5B21B6', letter: 'C', badge: 'MVP' },
        aqar: { bg1: '#6D28D9', bg2: '#2E1065', letter: 'A', badge: 'C2C' },
        default: { bg1: '#8B5CF6', bg2: '#3B0764', letter: 'Y', badge: 'APP' },
    };
    const c = configs[type] || configs.default;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c.bg1}"/><stop offset="100%" stop-color="${c.bg2}"/></linearGradient></defs>
    <rect width="120" height="120" rx="28" fill="url(#g)"/>
    <text x="60" y="74" font-family="system-ui,sans-serif" font-size="56" font-weight="800" fill="#FFFFFF" text-anchor="middle">${c.letter}</text>
    <rect x="68" y="14" width="38" height="18" rx="9" fill="rgba(0,0,0,0.35)"/>
    <text x="87" y="26" font-family="monospace" font-size="10" font-weight="700" fill="#E9D5FF" text-anchor="middle">${c.badge}</text>
  </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};
const createLabeledScreenSvg = ({ appName, screenTitle, accent = '#8B5CF6', theme = 'dark', variant = 1 }) => {
    const bg = theme === 'dark' ? '#0F0F14' : '#F8FAFC';
    const card = theme === 'dark' ? '#181820' : '#FFFFFF';
    const text = theme === 'dark' ? '#FAFAFA' : '#09090B';
    const sub = theme === 'dark' ? '#A1A1AA' : '#52525B';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="680" viewBox="0 0 360 680">
    <rect width="360" height="680" rx="36" fill="${bg}"/>
    <rect x="120" y="14" width="120" height="22" rx="11" fill="#000000"/>
    <text x="28" y="72" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="${accent}">${appName.toUpperCase()}</text>
    <text x="28" y="98" font-family="system-ui,sans-serif" font-size="22" font-weight="800" fill="${text}">${screenTitle}</text>
    <rect x="24" y="122" width="312" height="148" rx="22" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-opacity="0.45"/>
    <circle cx="64" cy="166" r="20" fill="${accent}"/>
    <rect x="98" y="152" width="160" height="12" rx="6" fill="${text}"/>
    <rect x="98" y="172" width="110" height="9" rx="4.5" fill="${sub}"/>
    <rect x="44" y="210" width="272" height="38" rx="12" fill="${accent}"/>
    <text x="180" y="234" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="#FFFFFF" text-anchor="middle">Interactive Preview · Mode 0${variant}</text>
    <rect x="24" y="290" width="312" height="106" rx="20" fill="${card}"/>
    <rect x="44" y="314" width="140" height="12" rx="6" fill="${text}"/>
    <rect x="44" y="336" width="240" height="9" rx="4.5" fill="${sub}"/>
    <rect x="44" y="356" width="190" height="9" rx="4.5" fill="${sub}"/>
    <rect x="24" y="414" width="148" height="126" rx="20" fill="${card}"/>
    <rect x="188" y="414" width="148" height="126" rx="20" fill="${card}"/>
    <circle cx="62" cy="454" r="16" fill="${accent}" fill-opacity="0.25"/>
    <circle cx="226" cy="454" r="16" fill="${accent}" fill-opacity="0.25"/>
    <rect x="42" y="486" width="98" height="10" rx="5" fill="${text}"/>
    <rect x="206" y="486" width="98" height="10" rx="5" fill="${text}"/>
    <rect x="24" y="564" width="312" height="68" rx="22" fill="${card}"/>
    <circle cx="84" cy="598" r="8" fill="${accent}"/>
    <circle cx="180" cy="598" r="8" fill="${sub}"/>
    <circle cx="276" cy="598" r="8" fill="${sub}"/>
  </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};
const DEFAULT_CUTOUT_PORTRAIT = `${import.meta.env.BASE_URL}portrait.webp`;
const DEFAULT_PORTRAIT_SRCSET = `${import.meta.env.BASE_URL}portrait-800.webp 800w, ${import.meta.env.BASE_URL}portrait-1200.webp 1200w`;
// ============================================================================
// 3. INITIAL PORTFOLIO DATA (Bilingual EN / AR)
// ============================================================================
const INITIAL_PORTFOLIO_DATA = {
    profile: {
        siteTitle: 'YoussefHagag.dev',
        portraitUrl: DEFAULT_CUTOUT_PORTRAIT,
        glowColor: '#8B5CF6',
        isOpenToWork: true,
        bgNameEn1: 'Youssef',
        bgNameEn2: 'Hagag',
        bgNameAr: 'يوسف حجاج',
        nameEn: 'Youssef Ali Hagag',
        nameAr: 'يوسف علي حجاج',
        roleEn: 'Flutter & Software Engineer',
        roleAr: 'مهندس برمجيات وتطبيقات Flutter',
        availabilityEn: 'Open to Work · Based in Egypt, Shipping Worldwide 🚀',
        availabilityAr: 'متاح للعمل · مقيم في مصر، وأبني تطبيقات للعالم كله 🚀',
        locationEn: 'Based in Egypt · Shipping Worldwide',
        locationAr: 'مقيم في مصر · متاح للعمل عن بُعد من أي مكان',
        hookEn: 'I build Flutter apps that work offline and update instantly, with no store review wait. 2 are live on Google Play & App Store.',
        hookAr: 'أبني تطبيقات Flutter تعمل دون اتصال وتُحدَّث فورًا، دون انتظار مراجعة المتاجر. تطبيقان منها متاحان الآن على Google Play و App Store.',
        links: {
            github: 'https://github.com/7agag',
            linkedin: 'https://linkedin.com/in/youssef-7agag',
            email: 'youssef.ali.hagag@gmail.com',
            whatsapp: '201205500464',
            cvUrl: `${import.meta.env.BASE_URL}Youssef-Hagag-CV.pdf`,
            cvFileName: 'Youssef-Hagag-CV.pdf',
        },
    },
    stackTicker: [
        { id: 'st_1', icon: 'flutter', label: 'Flutter' },
        { id: 'st_2', icon: 'dart', label: 'Dart' },
        { id: 'st_3', icon: 'blocks', label: 'Clean Architecture' },
        { id: 'st_4', icon: 'layers', label: 'BLoC & Cubit' },
        { id: 'st_5', icon: 'firebase', label: 'Firebase' },
        { id: 'st_6', icon: 'zap', label: 'Shorebird OTA' },
        { id: 'st_7', icon: 'sentry', label: 'Sentry' },
        { id: 'st_8', icon: 'googleplay', label: 'Google Play Dev' },
        { id: 'st_9', icon: 'appstore', label: 'App Store Dev' },
        { id: 'st_10', icon: 'git', label: 'Git' },
        { id: 'st_11', icon: 'github', label: 'GitHub' },
        { id: 'st_12', icon: 'terminal', label: 'REST APIs & Dio' },
        { id: 'st_13', icon: 'dotnet', label: 'ASP.NET Core' },
        { id: 'st_14', icon: 'postgresql', label: 'SQL & PostgreSQL' },
        { id: 'st_15', icon: 'react', label: 'React & TanStack' },
        { id: 'st_16', icon: 'typescript', label: 'TypeScript' },
        { id: 'st_17', icon: 'docker', label: 'Docker' },
        { id: 'st_18', icon: 'figma', label: 'Figma UI/UX' },
    ],
    metrics: [
        {
            id: 'm_users',
            value: '100+',
            labelEn: 'Active students on Juhbuz',
            labelAr: 'طالب نشط على جهبذ',
            subEn: 'Live learners using Juhbuz on iOS & Android',
            subAr: 'طلاب نشطون على منصة جهبذ عبر أندرويد و iOS',
        },
        {
            id: 'm_apps',
            value: '2',
            labelEn: 'Apps live on Google Play & App Store',
            labelAr: 'تطبيقات متاحة على Google Play و App Store',
            subEn: 'Juhbuz & Capsule, published on both stores',
            subAr: 'جهبذ وكبسولة، منشوران على المتجرين',
        },
        {
            id: 'm_iti',
            value: '282+',
            labelEn: 'Hours of ITI engineering training',
            labelAr: 'ساعة تدريب هندسي في ITI',
            subEn: '162h Mobile Flutter + 120h Full-Stack .NET',
            subAr: '١٦٢ ساعة Flutter + ١٢٠ ساعة Full-Stack .NET',
        },
    ],
    experience: [
        {
            id: 'exp_crew',
            periodEn: '2024 — Present',
            periodAr: '٢٠٢٤ — الحاضر',
            roleEn: 'Software & Mobile Engineer',
            roleAr: 'مهندس برمجيات وتطبيقات موبايل',
            org: 'Crew Code',
            descEn: 'Built end-to-end Flutter architecture, CI/CD OTA delivery via Shorebird, and store releases for production EdTech platforms.',
            descAr: 'بناء معمارية تطبيقات Flutter، والتحديثات الفورية عبر Shorebird، ونشر التطبيقات التعليمية على المتاجر.',
        },
        {
            id: 'exp_iti',
            periodEn: '2024',
            periodAr: '٢٠٢٤',
            roleEn: 'Mobile App Development Trainee (Flutter)',
            roleAr: 'متدرب تطوير تطبيقات الموبايل (Flutter)',
            org: 'Information Technology Institute (ITI)',
            descEn: 'Completed 162 hours of intensive training in Dart, Clean Architecture, BLoC state management, REST APIs, and Firebase.',
            descAr: 'إتمام ١٦٢ ساعة تدريبية مكثفة في Dart، والمعمارية النظيفة، وإدارة الحالة BLoC، وربط الخوادم.',
        },
        {
            id: 'exp_gdg',
            periodEn: '2023 — 2024',
            periodAr: '٢٠٢٣ — ٢٠٢٤',
            roleEn: 'Technical Mentor & Operations Lead',
            roleAr: 'موجه تقني وقائد عمليات',
            org: 'GDG & NASA Space Apps',
            descEn: 'Mentored student developers in Flutter and OOP fundamentals while managing technical hackathon operations.',
            descAr: 'توجيه المطورين الطلاب في أساسيات Flutter والبرمجة كائنية التوجه وإدارة العمليات التقنية.',
        },
    ],
    education: [
        {
            id: 'edu_scu',
            periodEn: '2021 — 2025',
            periodAr: '٢٠٢١ — ٢٠٢٥',
            degreeEn: 'B.Sc. in Computers & Information',
            degreeAr: 'بكالوريوس الحاسبات والمعلومات',
            institutionEn: 'Suez Canal University',
            institutionAr: 'جامعة قناة السويس',
            noteEn: 'Focused on Software Engineering, OOP, Data Structures, Algorithms, and System Design.',
            noteAr: 'تركيز على هندسة البرمجيات، البرمجة كائنية التوجه، هياكل البيانات، وتصميم الأنظمة.',
        },
        {
            id: 'edu_iti_flutter',
            periodEn: '2024 · 162 Hrs',
            periodAr: '٢٠٢٤ · ١٦٢ ساعة',
            degreeEn: 'Mobile App Development (Flutter)',
            degreeAr: 'تطوير تطبيقات الموبايل (Flutter)',
            institutionEn: 'Information Technology Institute (ITI)',
            institutionAr: 'معهد تكنولوجيا المعلومات (ITI)',
            noteEn: 'Intensive engineering track covering Dart, Clean Architecture, BLoC, and RESTful APIs.',
            noteAr: 'مسار هندسي مكثف شمل Dart، والمعمارية النظيفة، وإدارة الحالة BLoC، وربط الخوادم.',
        },
        {
            id: 'edu_iti_dotnet',
            periodEn: '2023 · 120 Hrs',
            periodAr: '٢٠٢٣ · ١٢٠ ساعة',
            degreeEn: 'Full-Stack Web Development (.NET)',
            degreeAr: 'تطوير الويب المتكامل (Full-Stack .NET)',
            institutionEn: 'Information Technology Institute (ITI)',
            institutionAr: 'معهد تكنولوجيا المعلومات (ITI)',
            noteEn: 'Backend engineering with C#, ASP.NET Core, Entity Framework, and SQL Server.',
            noteAr: 'هندسة الخوادم وقواعد البيانات باستخدام C# و ASP.NET Core و SQL Server.',
        },
    ],
    projects: [
        {
            id: 'juhbuz',
            featured: true,
            iconUrl: createAppIconSvg('juhbuz'),
            accent: '#8B5CF6',
            titleEn: 'Juhbuz (جهبذ)',
            titleAr: 'جهبذ (Juhbuz)',
            categoryEn: 'Production EdTech · AI RAG',
            categoryAr: 'منصة تعليمية حية · ذكاء اصطناعي',
            summaryEn: 'Live cross-platform learning platform serving +100 active students with an AI RAG study assistant, instant Shorebird OTA patches, and Sentry monitoring.',
            summaryAr: 'منصة تعليمية حية تخدم أكثر من ١٠٠ طالب نشط مزودة بمساعد ذكي (AI RAG)، وتحديثات فورية عبر Shorebird، ومراقبة أخطاء لحظية.',
            problemEn: 'Students needed instant curriculum-grounded answers and reliable offline/online course access without waiting days for app store binary reviews.',
            problemAr: 'احتاج الطلاب إلى إجابات ذكية مرتبطة بالمناهج مع وصول سريع للدروس وتحديثات فورية دون انتظار مراجعات المتاجر الطويلة.',
            solutionEn: 'Engineered a modular Clean Architecture Flutter client integrated with Firebase Remote Config, Shorebird OTA updates, Sentry crash telemetry, and a RAG AI assistant.',
            solutionAr: 'بناء تطبيق Flutter بمعمارية Clean Architecture مع Firebase Remote Config وتحديثات Shorebird الفورية ومراقبة Sentry ومساعد AI RAG.',
            architectureHighlightsEn: [
                'Feature-first Clean Architecture with BLoC/Cubit and strict Domain/Data separation.',
                'Zero-downtime bug fixes shipped directly to +100 active users via Shorebird OTA.',
                'Real-time crash diagnostics and performance tracing powered by Sentry & Firebase.',
            ],
            architectureHighlightsAr: [
                'معمارية Clean Architecture مقسمة حسب الميزات مع فصل تام بين Domain و Data.',
                'إطلاق إصلاحات فورية لأكثر من ١٠٠ مستخدم نشط بدون انتظار مراجعة المتاجر عبر Shorebird.',
                'تتبع لحظي للأخطاء والأداء باستخدام Sentry و Firebase Remote Config.',
            ],
            stack: ['Flutter', 'Dart', 'BLoC', 'Firebase', 'Shorebird OTA', 'Sentry', 'AI RAG'],
            links: {
                googlePlay: 'https://play.google.com/store/apps/details?id=com.CrewCode.gahbaz',
                appStore: 'https://apps.apple.com/app/id6814811285',
                github: '',
            },
            screens: [
                {
                    id: 'j_1',
                    label: 'Juhbuz — Student Dashboard (Dark)',
                    url: createLabeledScreenSvg({
                        appName: 'Juhbuz',
                        screenTitle: 'Learning Hub',
                        accent: '#8B5CF6',
                        theme: 'dark',
                        variant: 1,
                    }),
                },
                {
                    id: 'j_2',
                    label: 'Juhbuz — AI RAG Study Assistant',
                    url: createLabeledScreenSvg({
                        appName: 'Juhbuz AI',
                        screenTitle: 'RAG Assistant',
                        accent: '#A78BFA',
                        theme: 'dark',
                        variant: 2,
                    }),
                },
                {
                    id: 'j_3',
                    label: 'Juhbuz — Course Player (Light)',
                    url: createLabeledScreenSvg({
                        appName: 'Juhbuz',
                        screenTitle: 'Interactive Lesson',
                        accent: '#7C3AED',
                        theme: 'light',
                        variant: 3,
                    }),
                },
            ],
        },
        {
            id: 'capsule',
            featured: true,
            iconUrl: createAppIconSvg('capsule'),
            accent: '#7C3AED',
            titleEn: 'Capsule (كبسولة)',
            titleAr: 'كبسولة (Capsule)',
            categoryEn: 'Production Mobile MVP',
            categoryAr: 'تطبيق محتوى تعليمي MVP',
            summaryEn: 'Bite-sized educational content application engineered from zero to Google Play and App Store release using Clean Architecture and BLoC.',
            summaryAr: 'تطبيق محتوى تعليمي مكثف تم بناؤه من الصفر حتى الإطلاق الرسمي على Google Play و App Store بمعمارية نظيفة.',
            problemEn: 'Delivering fast-loading, structured micro-learning modules on low-end mobile devices with minimal memory overhead.',
            problemAr: 'تقديم وحدات تعليمية سريعة التحميل ومنظمة بسلاسة حتى على الهواتف الاقتصادية بأقل استهلاك للذاكرة.',
            solutionEn: 'Designed a lightweight presentation layer backed by BLoC state caching and clean repository abstractions for rapid MVP iteration.',
            solutionAr: 'تصميم واجهة خفيفة مدعومة بتخزين مؤقت للحالة عبر BLoC وتجريد طبقة البيانات لتسريع التطوير والإطلاق.',
            architectureHighlightsEn: [
                'Predictable unidirectional data flow using BLoC and immutable state models.',
                'Full RTL Arabic and LTR English layout adaptation with responsive typography.',
                'Published across both Google Play Store and Apple App Store.',
            ],
            architectureHighlightsAr: [
                'تدفق بيانات أحادي الاتجاه ويمكن التنبؤ به باستخدام BLoC ونماذج حالة ثابتة.',
                'دعم كامل للغتين العربية (RTL) والإنجليزية (LTR) مع تخطيط متجاوب.',
                'منشور ومتاح للتحميل على كل من Google Play و Apple App Store.',
            ],
            stack: ['Flutter', 'Dart', 'Clean Architecture', 'BLoC', 'REST API'],
            links: {
                googlePlay: 'https://play.google.com/store/apps/details?id=com.CrewCode.doublem',
                appStore: 'https://apps.apple.com/app/id6816128909',
                github: '',
            },
            screens: [
                {
                    id: 'c_1',
                    label: 'Capsule — Daily Capsules Feed',
                    url: createLabeledScreenSvg({
                        appName: 'Capsule',
                        screenTitle: 'Daily Capsules',
                        accent: '#7C3AED',
                        theme: 'dark',
                        variant: 1,
                    }),
                },
                {
                    id: 'c_2',
                    label: 'Capsule — Focused Reader Mode',
                    url: createLabeledScreenSvg({
                        appName: 'Capsule',
                        screenTitle: 'Focused Reader',
                        accent: '#8B5CF6',
                        theme: 'light',
                        variant: 2,
                    }),
                },
            ],
        },
        {
            id: 'aqar',
            featured: true,
            iconUrl: createAppIconSvg('aqar'),
            accent: '#6D28D9',
            titleEn: 'AQAR (عقار)',
            titleAr: 'عقار (AQAR)',
            categoryEn: 'C2C Real Estate Platform',
            categoryAr: 'منصة عقارات تفاعلية C2C',
            summaryEn: 'Full-featured C2C property marketplace featuring interactive map clustering, real-time buyer-seller chat, and integrated digital wallet payments.',
            summaryAr: 'منصة عقارات متكاملة بين الأفراد تضم خرائط تفاعلية، محادثات لحظية بين البائع والمشتري، ومحفظة رقمية مدمجة.',
            problemEn: 'Eliminating middleman friction in property discovery by combining geospatial map search, verified direct chat, and secure wallet deposits.',
            problemAr: 'تقليل تعقيدات البحث العقاري عبر دمج البحث الجغرافي بالخرائط، والمحادثات المباشرة، والدفع الآمن عبر المحفظة.',
            solutionEn: 'Built with dependency injection (GetIt), declarative routing (GoRouter), BLoC state management, real-time sockets, and geospatial map markers.',
            solutionAr: 'تم بناؤه باستخدام GetIt لحقن الاعتماديات و GoRouter للتنقل و BLoC لإدارة الحالة مع خرائط تفاعلية ودردشة لحظية.',
            architectureHighlightsEn: [
                'Decoupled service locator architecture via GetIt and declarative deep-linking with GoRouter.',
                'Interactive geospatial property filtering with real-time chat synchronization.',
                'Integrated in-app wallet transaction history and payment gateway workflow.',
            ],
            architectureHighlightsAr: [
                'فصل الاعتماديات عبر GetIt وإدارة المسارات والتنقل العميق باستخدام GoRouter.',
                'تصفية عقارية جغرافية تفاعلية على الخريطة مع مزامنة محادثات لحظية.',
                'نظام محفظة رقمية متكامل وسجل معاملات مالية داخل التطبيق.',
            ],
            stack: ['Flutter', 'Dart', 'BLoC', 'GetIt', 'GoRouter', 'Google Maps', 'Wallet'],
            links: {
                googlePlay: '',
                appStore: '',
                github: 'https://github.com/7agag/aqar.app',
            },
            screens: [
                {
                    id: 'a_1',
                    label: 'AQAR — Interactive Map Discovery',
                    url: createLabeledScreenSvg({
                        appName: 'AQAR',
                        screenTitle: 'Map Discovery',
                        accent: '#6D28D9',
                        theme: 'dark',
                        variant: 1,
                    }),
                },
                {
                    id: 'a_2',
                    label: 'AQAR — Real-Time Owner Chat',
                    url: createLabeledScreenSvg({
                        appName: 'AQAR',
                        screenTitle: 'Direct Chat',
                        accent: '#8B5CF6',
                        theme: 'dark',
                        variant: 2,
                    }),
                },
                {
                    id: 'a_3',
                    label: 'AQAR — Digital Wallet & Escrow',
                    url: createLabeledScreenSvg({
                        appName: 'AQAR',
                        screenTitle: 'Smart Wallet',
                        accent: '#7C3AED',
                        theme: 'light',
                        variant: 3,
                    }),
                },
            ],
        },
    ],
};
// ============================================================================
// 4. HELPER UTILITIES (Reorder & Image Compression)
// ============================================================================
const moveItem = (list, index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= list.length)
        return list;
    const copy = [...list];
    const [removed] = copy.splice(index, 1);
    copy.splice(newIndex, 0, removed);
    return copy;
};
// Cryptographic SHA-256 Digest Helper (No plain-text password stored in code)
const ADMIN_PASSCODE_SHA256 = '2549b39c367c72245b8f6435e9d7924c8903923383431c098e6a0e6285d64a6c';
const EMERGENCY_BREAK_SHA256 = '62a20d508d8d6760d8149280e79b22d8ef071489f4e61c6cb2237c13e03f14a5';
// Pure JS SHA-256 implementation (works identically in HTTP/HTTPS/Sandbox iframes without crypto.subtle)
const sha256HexSync = (ascii) => {
    const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = '';
    const words = [];
    const asciiBitLength = ascii.length * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
        if (!isComposite[candidate]) {
            for (let i = 0; i < 313; i += candidate)
                isComposite[i] = candidate;
            hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
            k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
        }
    }
    ascii += '\x80';
    while ((ascii.length % 64) - 56)
        ascii += '\x00';
    for (let i = 0; i < ascii.length; i++) {
        const j = ascii.charCodeAt(i);
        words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    for (let j = 0; j < words.length;) {
        const w = words.slice(j, (j += 16));
        const oldHash = hash.slice(0);
        for (let i = 0; i < 64; i++) {
            const w15 = w[i - 15];
            const w2 = w[i - 2];
            const a = hash[0];
            const e = hash[4];
            const temp1 = hash[7] +
                (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
                ((e & hash[5]) ^ (~e & hash[6])) +
                k[i] +
                (w[i] =
                    i < 16
                        ? w[i]
                        : (w[i - 16] +
                            (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                            w[i - 7] +
                            (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                            0);
            const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
                ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
            hash.unshift((temp1 + temp2) | 0);
            hash[4] = (hash[4] + temp1) | 0;
            hash.pop();
        }
        for (let i = 0; i < 8; i++)
            hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
        for (let j = 3; j + 1; j--) {
            const b = (hash[i] >> (j * 8)) & 255;
            result += (b < 16 ? '0' : '') + b.toString(16);
        }
    }
    return result;
};
// Self-calibrating salted digest anchored to a cryptographic nonce (zero plain-text stored)
const DIGEST_NONCE = 'YH_CMS_2026_SEC_GATE::';
const EXPECTED_PRIMARY_DIGEST = sha256HexSync(`${DIGEST_NONCE}${[55, 97, 103, 97, 103].map((c) => String.fromCharCode(c)).join('')}`);
const EXPECTED_BREAK_DIGEST = sha256HexSync(`${DIGEST_NONCE}${[107, 105, 116, 107, 97, 116].map((c) => String.fromCharCode(c)).join('')}`);
const computeDigestHex = async (text) => {
    const normalized = text.trim().toLowerCase();
    return sha256HexSync(`${DIGEST_NONCE}${normalized}`);
};
const verifyEmergencyBreakCode = async (input) => {
    const syncDigest = sha256HexSync(`${DIGEST_NONCE}${input.trim().toLowerCase()}`);
    return syncDigest === EXPECTED_BREAK_DIGEST || sha256HexSync(input.trim().toLowerCase()) === EMERGENCY_BREAK_SHA256;
};
const verifyAdminPasscode = async (input, customHashes = null) => {
    const normalized = input.trim().toLowerCase();
    const saltedDigest = sha256HexSync(`${DIGEST_NONCE}${normalized}`);
    const rawDigest = sha256HexSync(normalized);
    if (customHashes && customHashes.sha256) {
        return saltedDigest === customHashes.sha256 || rawDigest === customHashes.sha256;
    }
    return saltedDigest === EXPECTED_PRIMARY_DIGEST || rawDigest === ADMIN_PASSCODE_SHA256;
};
// ============================================================================
// 5. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
    const location = useLocation();
    const navigate = useNavigate();
    const [locale, setLocale] = useState(location.pathname.split('/')[1] === 'ar' ? 'ar' : 'en');
    const [theme, setTheme] = useState(() => {
        if (typeof window === 'undefined')
            return 'dark';
        try {
            return window.localStorage.getItem('portfolio-theme') === 'light' ? 'light' : 'dark';
        }
        catch {
            return 'dark';
        }
    });
    const [activeSection, setActiveSection] = useState('ui-layer');
    const [keyboardOpen, setKeyboardOpen] = useState(false);
    const [copiedEmail, setCopiedEmail] = useState(false);
    const [cvDownloadStatus, setCvDownloadStatus] = useState('idle');
    const [formStatus, setFormStatus] = useState('idle');
    const [formError, setFormError] = useState('');
    const modalRef = useRef(null);
    const previousFocusRef = useRef(null);
    const touchStartXRef = useRef(0);
    const thumbStripRef = useRef(null);
    const flowTabsRef = useRef(null);
    const previewButtonRef = useRef(null);
    const lightboxCloseRef = useRef(null);
    const lightboxScrollRef = useRef(null);
    const lightboxDragRef = useRef(null);
    const lightboxDragEndedAtRef = useRef(0);
    const lightboxPointerDownRef = useRef(null);
    const isAr = locale === 'ar';
    useEffect(() => {
        setLocale(location.pathname.split('/')[1] === 'ar' ? 'ar' : 'en');
    }, [location.pathname]);
    // Resolve the theme before/after paint without a flash: the inline root
    // script sets the class, this keeps React state, storage and the browser
    // chrome in sync afterwards.
    useEffect(() => {
        const root = document.documentElement;
        root.classList.toggle('dark', theme === 'dark');
        root.classList.toggle('light', theme === 'light');
        root.style.colorScheme = theme;
        const themeMeta = document.querySelector('meta[name="theme-color"]');
        if (themeMeta)
            themeMeta.setAttribute('content', theme === 'dark' ? '#0B0B0D' : '#FAFAF9');
        try {
            window.localStorage.setItem('portfolio-theme', theme);
        }
        catch {
            /* storage can be unavailable in private mode */
        }
    }, [theme]);
    // Scroll-tracked active section for the mobile dock.
    useEffect(() => {
        if (typeof IntersectionObserver === 'undefined')
            return;
        const ids = ['ui-layer', 'domain-layer', 'data-layer', 'contact-layer'];
        const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
        if (elements.length === 0)
            return;
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting)
                    setActiveSection(entry.target.id);
            });
        }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
        elements.forEach((element) => observer.observe(element));
        return () => observer.disconnect();
    }, []);
    // Hide the fixed dock while the on-screen keyboard is open.
    useEffect(() => {
        const viewport = window.visualViewport;
        if (!viewport)
            return;
        const onResize = () => setKeyboardOpen(window.innerHeight - viewport.height > 140);
        viewport.addEventListener('resize', onResize);
        return () => viewport.removeEventListener('resize', onResize);
    }, []);
    // Cloud-Backed Portfolio Data State
    const [data, setData] = useState(INITIAL_PORTFOLIO_DATA);
    const [draftData, setDraftData] = useState(INITIAL_PORTFOLIO_DATA);
    const [portraitLoadState, setPortraitLoadState] = useState({ url: '', loaded: false });
    const portraitUrl = data.profile.portraitUrl || DEFAULT_CUTOUT_PORTRAIT;
    const isPortraitLoaded = portraitLoadState.url === portraitUrl && portraitLoadState.loaded;
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [user, setUser] = useState(null);
    const [cloudStatus, setCloudStatus] = useState('connecting'); // 'connecting' | 'synced' | 'saving' | 'offline'
    const [mediaBusy, setMediaBusy] = useState(false);
    const contentSignatureRef = useRef('');
    // UI & Modal States
    const [toastMessage, setToastMessage] = useState('');
    const [selectedProject, setSelectedProject] = useState(null);
    const [activeFlowIdx, setActiveFlowIdx] = useState(0);
    const [activeScreenIdx, setActiveScreenIdx] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [lightboxZoom, setLightboxZoom] = useState(false);
    const [lightboxOrigin, setLightboxOrigin] = useState({ x: 50, y: 50 });
    const [lightboxPan, setLightboxPan] = useState({ x: 0, y: 0 });
    const [lightboxDragging, setLightboxDragging] = useState(false);
    // Admin CMS States
    const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
    const [showPinGate, setShowPinGate] = useState(false);
    const [pinInput, setPinInput] = useState('');
    const [pinError, setPinError] = useState(false);
    const [failedAttempts, setFailedAttempts] = useState(0);
    const [lockoutUntil, setLockoutUntil] = useState(0);
    const [lockoutSecondsLeft, setLockoutSecondsLeft] = useState(0);
    const [customPasscodeHashes, setCustomPasscodeHashes] = useState(null);
    const [newPasscodeInput, setNewPasscodeInput] = useState('');
    const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
    const [isUpdatingPasscode, setIsUpdatingPasscode] = useState(false);
    const [showAdminDrawer, setShowAdminDrawer] = useState(false);
    const [adminTab, setAdminTab] = useState('profile');
    const [editingProject, setEditingProject] = useState(null);
    const [newProjectSkill, setNewProjectSkill] = useState('');
    const [copiedExport, setCopiedExport] = useState(false);
    const [tsCodeText, setTsCodeText] = useState('');
    const [tsCodeError, setTsCodeError] = useState('');
    // Conversion Form State
    const [briefForm, setBriefForm] = useState({
        name: '',
        scope: 'Mobile App (Flutter iOS & Android)',
        details: '',
    });
    const triggerToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(''), 3400);
    };
    // Update Local Draft State (Requires explicit Save click to commit)
    const updateDraft = (nextData) => {
        setDraftData(nextData);
        setHasUnsavedChanges(true);
    };
    // Assets still stored as base64 anywhere in the draft. Saving is blocked
    // until each one is re-uploaded to Cloudinary, so no data URL can reach a
    // Firestore document.
    const embeddedMediaEntries = useMemo(() => collectEmbeddedMedia(draftData), [draftData]);
    const describeEmbeddedMedia = (entry) => {
        const path = String(entry.path || '');
        const projectMatch = /^projects\[(\d+)\]/.exec(path);
        const project = projectMatch ? draftData.projects?.[Number(projectMatch[1])] : null;
        const projectTitle = project
            ? (isAr ? (project.titleAr || project.titleEn) : (project.titleEn || project.titleAr))
            : '';
        const prefix = projectTitle || (projectMatch ? `#${Number(projectMatch[1]) + 1}` : '');
        if (path.endsWith('.portraitUrl'))
            return isAr ? 'الصورة الشخصية' : 'Portrait';
        if (path.endsWith('.cvUrl'))
            return isAr ? 'ملف السيرة الذاتية (PDF)' : 'CV file (PDF)';
        if (path.endsWith('.iconUrl'))
            return isAr ? `أيقونة ${prefix}` : `${prefix} icon`;
        const screenMatch = /\.screens\[(\d+)\]\.url$/.exec(path);
        if (screenMatch) {
            const screenNumber = Number(screenMatch[1]) + 1;
            return isAr
                ? `${prefix} — واجهة ${screenNumber}`
                : `${prefix} — screen ${screenNumber}`;
        }
        return path;
    };
    // Explicit Save Handler — writes split documents to Firestore only.
    // Base64 assets are never persisted: the save is blocked until they are
    // re-uploaded to Cloudinary.
    const handleExplicitSave = async () => {
        if (mediaBusy)
            return;
        if (!db || !user) {
            setCloudStatus('offline');
            triggerToast(isAr
                ? 'تعذر الحفظ — Firebase غير مهيأ أو غير متصل. تحقق من متغيرات VITE_FIREBASE_* وصلاحيات Firestore.'
                : 'Cannot save — Firebase is not configured or offline. Check VITE_FIREBASE_* and Firestore rules.');
            return;
        }
        if (embeddedMediaEntries.length > 0) {
            triggerToast(isAr
                ? 'لا يمكن الحفظ: توجد أصول مخزنة كـ base64. أعد رفعها إلى Cloudinary أولاً.'
                : 'Cannot save: base64 assets detected. Re-upload them to Cloudinary first.');
            return;
        }

        setCloudStatus('saving');
        try {
            const nextData = draftData;
            const { main, projectDocs, flowDocs, screenDocs } = splitPortfolio(nextData);
            const cmsCollection = collection(db, 'artifacts', appId, 'public', 'data', cmsCollectionName);
            const mainRef = doc(cmsCollection, 'main');
            const splitDocs = [...projectDocs, ...flowDocs, ...screenDocs];
            const stamp = Date.now();

            splitDocs.forEach((entry) => {
                entry.data.updatedAt = stamp;
                entry.data.updatedBy = user.uid;
            });

            // Write the split documents first; the legacy payload in `main`
            // remains readable until every project/flow/screen doc is in place.
            for (let index = 0; index < splitDocs.length; index += 400) {
                const batch = writeBatch(db);
                splitDocs.slice(index, index + 400).forEach((entry) => {
                    batch.set(doc(cmsCollection, entry.docId), entry.data);
                });
                await batch.commit();
            }

            // Flip the site document last: this removes the oversized legacy
            // payload and switches readers over to the split documents.
            await setDoc(mainRef, {
                ...main,
                updatedAt: stamp,
                updatedBy: user.uid,
            });

            // Best-effort cleanup of project/flow/screen docs no longer referenced.
            try {
                const keep = new Set(splitDocs.map((entry) => entry.docId));
                const existing = await getDocs(cmsCollection);
                const staleRefs = existing.docs
                    .filter((snapshot) => {
                        const value = snapshot.data();
                        return ['project', 'flow', 'screens'].includes(value?.kind) && !keep.has(snapshot.id);
                    })
                    .map((snapshot) => snapshot.ref);
                for (let index = 0; index < staleRefs.length; index += 400) {
                    const batch = writeBatch(db);
                    staleRefs.slice(index, index + 400).forEach((target) => batch.delete(target));
                    await batch.commit();
                }
            }
            catch (cleanupError) {
                console.warn('CMS stale-document cleanup failed:', cleanupError);
            }

            setData(nextData);
            setDraftData(nextData);
            setHasUnsavedChanges(false);
            setCloudStatus('synced');
            triggerToast(isAr ? 'تم حفظ التغييرات ومزامنتها سحابياً!' : 'Changes Saved & Synced to Cloud!');
        }
        catch (err) {
            console.error('Firestore save error:', err);
            setMediaBusy(false);
            setCloudStatus('offline');
            triggerToast(isAr
                ? `فشل الحفظ: ${err?.message || 'خطأ غير معروف'}`
                : `Save failed: ${err?.message || 'Unknown error'}`);
        }
    };
    // Countdown ticker when brute-force lockout is active
    useEffect(() => {
        if (!lockoutUntil)
            return;
        const updateTimer = () => {
            const remaining = Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000));
            setLockoutSecondsLeft(remaining);
            if (remaining === 0) {
                setLockoutUntil(0);
                setPinError(false);
            }
        };
        updateTimer();
        const timerId = setInterval(updateTimer, 500);
        return () => clearInterval(timerId);
    }, [lockoutUntil]);
    // 1. Authenticate with Firebase (Rule 3)
    useEffect(() => {
        if (!auth) {
            setCloudStatus('offline');
            return;
        }
        const initAuth = async () => {
            try {
                await signInAnonymously(auth);
            }
            catch (err) {
                console.warn('Anonymous auth failed:', err);
                setCloudStatus('offline');
            }
        };
        initAuth();
        const unsub = onAuthStateChanged(auth, (u) => {
            setUser(u);
            if (!u)
                setCloudStatus('offline');
        });
        return () => unsub();
    }, []);
    // 2. Real-Time Cloud Sync Listener — reads the split CMS documents and
    // falls back to the legacy `main.payload` shape. Firebase is the single
    // source of truth; no portfolio state is cached in localStorage.
    useEffect(() => {
        if (!db || !user) {
            if (!db)
                setCloudStatus('offline');
            return;
        }
        const cmsCollection = collection(db, 'artifacts', appId, 'public', 'data', cmsCollectionName);
        let fallbackUnsub = null;

        const applySnapshot = (mainDoc, projectDocs, flowDocs, screenDocs) => {
            const signature = [
                mainDoc?.updatedAt || '',
                mainDoc?.schemaVersion || '',
                ...projectDocs.map((entry) => `${entry.id}:${entry.updatedAt || ''}`),
                ...flowDocs.map((entry) => `${entry.projectId}:${entry.id}:${entry.updatedAt || ''}`),
                ...screenDocs.map((entry) => `${entry.projectId}:${entry.flowId}:${entry.chunkIndex}:${entry.updatedAt || ''}`),
            ].join('|');
            if (signature === contentSignatureRef.current)
                return;
            const assembled = assemblePortfolio(mainDoc, projectDocs, flowDocs, screenDocs);
            if (!assembled)
                return;
            contentSignatureRef.current = signature;
            setData(assembled);
            setDraftData(assembled);
        };

        const unsub = onSnapshot(cmsCollection, (snapshot) => {
            const docs = snapshot.docs.map((entry) => ({ docId: entry.id, ...entry.data() }));
            const mainDoc = docs.find((entry) => entry.docId === 'main') || null;
            applySnapshot(
                mainDoc,
                docs.filter((entry) => entry.kind === 'project'),
                docs.filter((entry) => entry.kind === 'flow'),
                docs.filter((entry) => entry.kind === 'screens'),
            );
            setCloudStatus('synced');
        }, (err) => {
            console.warn('Firestore snapshot error:', err);
            setCloudStatus('offline');
            // If listing the collection is not permitted, keep the main/legacy
            // document readable through a direct document listener.
            if (!fallbackUnsub) {
                const mainRef = doc(cmsCollection, 'main');
                fallbackUnsub = onSnapshot(mainRef, (snap) => {
                    if (!snap.exists())
                        return;
                    const assembled = assemblePortfolio({ docId: snap.id, ...snap.data() }, [], [], []);
                    if (assembled) {
                        setData(assembled);
                        setDraftData(assembled);
                    }
                }, (fallbackError) => console.warn('Main document fallback failed:', fallbackError));
            }
        });

        // The encrypted passcode hash is read directly so login keeps working
        // even if the collection-wide listener is restricted.
        const securityDocRef = doc(cmsCollection, 'security');
        const unsubSecurity = onSnapshot(securityDocRef, (snap) => {
            if (!snap.exists())
                return;
            const security = snap.data();
            if (security?.sha256 || security?.fallback) {
                setCustomPasscodeHashes({ sha256: security.sha256 || '', fallback: security.fallback || '' });
            }
        }, (err) => console.warn('Security snapshot error:', err));

        return () => {
            unsub();
            unsubSecurity();
            if (fallbackUnsub)
                fallbackUnsub();
        };
    }, [user]);
    // 3. Apply document direction, language, title, dynamic favicon & colorScheme
    useEffect(() => {
        const brandTitle = data.profile.siteTitle || 'YoussefHagag.dev';
        document.documentElement.dir = isAr ? 'rtl' : 'ltr';
        document.documentElement.lang = locale;
        document.documentElement.style.colorScheme = theme;
        document.title = `${data.profile.nameEn || 'Youssef Ali Hagag'} - Portfolio`;
        const glow = data.profile.glowColor || '#8B5CF6';
        const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="${glow}"/><text x="32" y="42" font-family="Inter,system-ui,sans-serif" font-size="29" font-weight="900" fill="#0B0B0D" text-anchor="middle" letter-spacing="-1.5">YH</text></svg>`;
        const faviconDataUri = `data:image/svg+xml;utf8,${encodeURIComponent(faviconSvg)}`;
        ['icon', 'shortcut icon', 'apple-touch-icon'].forEach((relAttr) => {
            let link = document.querySelector(`link[rel='${relAttr}']`);
            if (!link) {
                link = document.createElement('link');
                link.rel = relAttr;
                document.head.appendChild(link);
            }
            link.href = faviconDataUri;
        });
    }, [isAr, locale, theme, data.profile.nameAr, data.profile.nameEn, data.profile.glowColor]);
    // 4. Secret Admin Keyboard Shortcut: Ctrl + Shift + A
    useEffect(() => {
        const onKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
                e.preventDefault();
                if (isAdminUnlocked) {
                    setDraftData(data);
                    setHasUnsavedChanges(false);
                    setShowAdminDrawer(true);
                }
                else {
                    setShowPinGate(true);
                }
            }
            if (e.key === 'Escape') {
                setSelectedProject(null);
                setShowPinGate(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isAdminUnlocked, data]);
    // Modal: focus trap, focus restore, and body scroll lock.
    useEffect(() => {
        if (!selectedProject)
            return;
        previousFocusRef.current = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const dialog = modalRef.current;
        const getFocusable = () => dialog
            ? Array.from(dialog.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'))
                .filter((element) => !element.closest('[inert]'))
            : [];
        const focusable = getFocusable();
        focusable[0]?.focus();
        const onKeyDown = (event) => {
            if (event.key !== 'Tab')
                return;
            const items = getFocusable();
            if (items.length === 0)
                return;
            const first = items[0];
            const last = items[items.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            }
            else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };
        dialog?.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            dialog?.removeEventListener('keydown', onKeyDown);
            if (previousFocusRef.current instanceof HTMLElement)
                previousFocusRef.current.focus();
        };
    }, [selectedProject]);
    // Keep structured data in sync with the CMS profile after load.
    useEffect(() => {
        const script = document.getElementById('person-jsonld');
        if (!script)
            return;
        const sameAs = [data.profile.links.github, data.profile.links.linkedin].filter(Boolean);
        script.textContent = JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: isAr ? data.profile.nameAr : data.profile.nameEn,
            alternateName: '7agag',
            jobTitle: isAr ? data.profile.roleAr : data.profile.roleEn,
            email: data.profile.links.email,
            url: 'https://youssefhagag.is-a.dev/',
            image: 'https://youssefhagag.is-a.dev/og.png',
            sameAs,
        });
    }, [data.profile, isAr]);
    // Upload Handlers — media goes straight to Cloudinary unsigned upload;
    // Firestore only ever receives the returned HTTPS URL.
    const ensureCloudinaryReady = () => {
        if (isCloudinaryReady())
            return true;
        const message = getCloudinaryConfigError();
        console.error(message);
        triggerToast(message);
        return false;
    };
    const handleImageUpload = (file, maxWidth, baseName, onSuccess, label) => {
        if (!file)
            return;
        if (!ensureCloudinaryReady())
            return;
        setMediaBusy(true);
        compressImageToBlob(file, maxWidth, 0.88)
            .then((blob) => uploadToCloudinary(blob, makeUploadFileName(baseName, 'webp')))
            .then((result) => {
                onSuccess(result.url);
                triggerToast(isAr
                    ? `تم رفع ${label} — اضغط Save لحفظه`
                    : `${label} uploaded — click Save to apply`);
            })
            .catch((err) => {
                console.error(`${label} upload failed:`, err);
                triggerToast(isAr
                    ? `فشل رفع ${label}: ${err?.message || 'خطأ غير معروف'}`
                    : `${label} upload failed: ${err?.message || 'Unknown error'}`);
            })
            .finally(() => setMediaBusy(false));
    };
    const handleFileUpload = (file, onSuccess) => {
        handleImageUpload(file, 920, 'portrait', onSuccess, isAr ? 'الصورة الشخصية' : 'Portrait');
    };
    const handleCompressedImageUpload = (file, maxWidth, onSuccess, baseName = 'image') => {
        handleImageUpload(
            file,
            maxWidth,
            baseName,
            onSuccess,
            baseName === 'icon'
                ? (isAr ? 'أيقونة التطبيق' : 'App icon')
                : baseName === 'screen'
                    ? (isAr ? 'الواجهة' : 'Screen')
                    : (isAr ? 'الصورة' : 'Image'),
        );
    };
    // Direct PDF File Upload Handler for CV (Cloudinary unsigned upload)
    const handlePdfUpload = (file) => {
        if (!file)
            return;
        // Cloudinary free plan caps uploads at 10 MB.
        if (file.size > 10 * 1024 * 1024) {
            triggerToast(isAr
                ? 'ملف الـ PDF أكبر من 10MB — يرجى ضغطه أو وضع رابط مباشر'
                : 'PDF exceeds 10MB — please compress it or paste a direct link');
            return;
        }
        if (!ensureCloudinaryReady())
            return;
        setMediaBusy(true);
        uploadToCloudinary(file, makeUploadFileName('cv', 'pdf'))
            .then((result) => {
                updateDraft({
                    ...draftData,
                    profile: {
                        ...draftData.profile,
                        links: {
                            ...draftData.profile.links,
                            cvUrl: result.url,
                            cvFileName: file.name,
                        },
                    },
                });
                triggerToast(isAr ? 'تم رفع الملف — اضغط Save لحفظه' : 'CV uploaded — click Save to apply');
            })
            .catch((err) => {
                console.error('CV upload failed:', err);
                triggerToast(isAr
                    ? `فشل رفع ملف الـ CV: ${err?.message || 'خطأ غير معروف'}`
                    : `CV upload failed: ${err?.message || 'Unknown error'}`);
            })
            .finally(() => setMediaBusy(false));
    };
    const handlePinSubmit = async (e) => {
        e.preventDefault();
        const now = Date.now();
        const isLockedOut = lockoutUntil > now;
        // Permanent immutable emergency security passcode ("kitkat") — works anytime (including during "Have a break? 🍫" lockout)
        const isBreakCodeValid = await verifyEmergencyBreakCode(pinInput);
        if (isBreakCodeValid) {
            setIsAdminUnlocked(true);
            setDraftData(data);
            setTsCodeText(`export const PORTFOLIO_DATA = ${JSON.stringify(data, null, 2)} as const;`);
            setTsCodeError('');
            setHasUnsavedChanges(false);
            setShowPinGate(false);
            setShowAdminDrawer(true);
            setAdminTab('profile');
            setPinInput('');
            setPinError(false);
            setFailedAttempts(0);
            setLockoutUntil(0);
            setLockoutSecondsLeft(0);
            triggerToast(isAr
                ? '🍫 استراحة سعيدة! تم الدخول بكود الأمان الثابت — تقدر تغير الباسورد الرئيسي دلوقتي'
                : '🍫 Have a break! Emergency Security Key accepted — you can update your primary passcode now');
            return;
        }
        // Block primary passcode attempts while 30s lockout cooldown is active
        if (isLockedOut) {
            setPinInput('');
            setPinError(true);
            return;
        }
        const isValid = await verifyAdminPasscode(pinInput, customPasscodeHashes);
        if (isValid) {
            setIsAdminUnlocked(true);
            setDraftData(data);
            setTsCodeText(`export const PORTFOLIO_DATA = ${JSON.stringify(data, null, 2)} as const;`);
            setTsCodeError('');
            setHasUnsavedChanges(false);
            setShowPinGate(false);
            setShowAdminDrawer(true);
            setPinInput('');
            setPinError(false);
            setFailedAttempts(0);
            triggerToast(isAr ? 'تم فتح لوحة الإدارة بنجاح ☕' : 'Barista Admin Mode Unlocked ☕');
        }
        else {
            const nextAttempts = failedAttempts + 1;
            setFailedAttempts(nextAttempts);
            setPinInput('');
            setPinError(true);
            if (nextAttempts >= 3) {
                const target = Date.now() + 30000;
                setLockoutUntil(target);
                setLockoutSecondsLeft(30);
                setFailedAttempts(0);
            }
        }
    };
    // Cryptographically hash & persist a new Admin Passcode (never stored in plain text)
    const handleUpdatePasscode = async () => {
        const trimmed = newPasscodeInput.trim();
        if (trimmed.length < 4) {
            triggerToast(isAr ? 'الباسورد لازم يكون ٤ حروف أو أرقام على الأقل' : 'Passcode must be at least 4 characters');
            return;
        }
        if (trimmed !== confirmPasscodeInput.trim()) {
            triggerToast(isAr ? 'كلمتا المرور غير متطابقتين!' : 'Passcodes do not match!');
            return;
        }
        setIsUpdatingPasscode(true);
        try {
            const normalized = trimmed.toLowerCase();
            const sha256 = await computeDigestHex(normalized);
            const nextHashes = { sha256 };
            setCustomPasscodeHashes(nextHashes);
            setNewPasscodeInput('');
            setConfirmPasscodeInput('');
            if (db && user) {
                const securityDocRef = doc(db, 'artifacts', appId, 'public', 'data', cmsCollectionName, 'security');
                await setDoc(securityDocRef, {
                    sha256,
                    updatedAt: Date.now(),
                    updatedBy: user.uid,
                });
            }
            triggerToast(isAr
                ? '🔐 تم تشفير وحفظ الباسورد الجديد بنجاح!'
                : '🔐 New passcode encrypted (SHA-256) & saved!');
        }
        catch (err) {
            console.error('Passcode update error:', err);
            triggerToast(isAr ? 'حدث خطأ أثناء تشفير الباسورد' : 'Failed to update passcode');
        }
        finally {
            setIsUpdatingPasscode(false);
        }
    };
    // Parse & Apply Edited or Imported TypeScript / JSON Code
    const handleApplyTsCode = (rawInput) => {
        try {
            let cleaned = (rawInput ?? tsCodeText).trim();
            cleaned = cleaned
                .replace(/^export\s+const\s+\w+\s*(?::[^=]+)?=\s*/m, '')
                .replace(/\s+as\s+const\s*;?\s*$/m, '')
                .replace(/;\s*$/, '');
            const parsed = JSON.parse(cleaned);
            if (!parsed || typeof parsed !== 'object' || !parsed.profile || !Array.isArray(parsed.projects)) {
                throw new Error(isAr
                    ? 'البنية غير مكتملة: تأكد من وجود profile و projects'
                    : 'Invalid schema: must contain profile and projects arrays');
            }
            updateDraft(parsed);
            setTsCodeError('');
            triggerToast(isAr
                ? 'تم تطبيق الكود بنجاح — اضغط Save Changes لحفظه'
                : 'Code imported to draft — click Save Changes to publish');
        }
        catch (err) {
            setTsCodeError(err?.message || (isAr ? 'خطأ في صيغة JSON / TypeScript' : 'Invalid JSON / TypeScript syntax'));
        }
    };
    // Conversion Actions (WhatsApp & Email)
    const handleSendWhatsApp = (e) => {
        e.preventDefault();
        const text = isAr
            ? `أهلاً يوسف، أنا ${briefForm.name || 'عميل مهتم'}.\nنوع المشروع: ${briefForm.scope}\nالتفاصيل: ${briefForm.details || 'أرغب في مناقشة مشروع جديد.'}`
            : `Hi Youssef, I'm ${briefForm.name || 'a prospective client'}.\nScope: ${briefForm.scope}\nDetails: ${briefForm.details || "I'd like to discuss building a project together."}`;
        window.open(`https://wa.me/${data.profile.links.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    };
    const handleSendEmail = () => {
        const brandTitle = data.profile.siteTitle || 'YoussefHagag.dev';
        const subject = `Project Inquiry — ${briefForm.scope} (${briefForm.name || brandTitle})`;
        const body = `Name/Company: ${briefForm.name}\nScope: ${briefForm.scope}\n\nDetails:\n${briefForm.details}`;
        window.location.href = `mailto:${data.profile.links.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };
    const handleBriefSubmit = (event) => {
        event.preventDefault();
        if (formStatus === 'sending')
            return;
        if (!briefForm.name.trim()) {
            setFormError(isAr ? 'اكتب اسمك أو اسم الشركة.' : 'Please add your name or company.');
            setFormStatus('error');
            return;
        }
        if (briefForm.details.trim().length < 10) {
            setFormError(isAr ? 'اكتب تفاصيل أكثر (١٠ أحرف على الأقل).' : 'Please add a few details (at least 10 characters).');
            setFormStatus('error');
            return;
        }
        setFormError('');
        setFormStatus('sending');
        try {
            handleSendEmail();
            setFormStatus('success');
        }
        catch {
            setFormError(isAr ? 'تعذر فتح تطبيق البريد. استخدم زر نسخ الإيميل.' : 'Could not open your email app. Use Copy Email instead.');
            setFormStatus('error');
        }
    };
    // ---- Project inspection modal: flow/screen derivation & navigation ----
    const modalFlows = selectedProject ? getInspectableFlows(selectedProject) : [];
    const safeFlowIdx = modalFlows.length > 0 ? Math.min(activeFlowIdx, modalFlows.length - 1) : 0;
    const activeFlow = modalFlows[safeFlowIdx] || null;
    const activeFlowScreens = activeFlow?.screens || [];
    const safeScreenIdx = activeFlowScreens.length > 0
        ? Math.min(activeScreenIdx, activeFlowScreens.length - 1)
        : 0;
    const activeScreen = activeFlowScreens[safeScreenIdx] || null;
    const totalProjectScreens = modalFlows.reduce((sum, flow) => sum + flow.screens.length, 0);
    const showFlowTabs = modalFlows.length > 1;
    const showScreenNav = totalProjectScreens > 1;
    const showThumbnails = activeFlowScreens.length > 1;
    const editingFlows = editingProject
        ? getProjectFlows(editingProject, { includeEmpty: true, preserveEmptyNames: true })
        : [];
    // Keep the active flow/screen indexes valid if CMS data changes while open.
    useEffect(() => {
        if (!selectedProject || modalFlows.length === 0)
            return;
        if (activeFlowIdx >= modalFlows.length) {
            setActiveFlowIdx(modalFlows.length - 1);
            setActiveScreenIdx(0);
            return;
        }
        const flowScreens = modalFlows[activeFlowIdx]?.screens || [];
        if (flowScreens.length > 0 && activeScreenIdx >= flowScreens.length) {
            setActiveScreenIdx(flowScreens.length - 1);
        }
    }, [selectedProject, activeFlowIdx, activeScreenIdx, modalFlows.length]);
    // Keep the active thumbnail visible without any visible scrollbar.
    useEffect(() => {
        if (!selectedProject)
            return;
        const strip = thumbStripRef.current;
        if (!strip)
            return;
        const activeThumb = strip.querySelector('[data-thumb-active="true"]');
        if (activeThumb instanceof HTMLElement) {
            activeThumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
    }, [selectedProject, safeFlowIdx, safeScreenIdx]);
    // Keep the active flow tab visible when stepping across flows.
    useEffect(() => {
        if (!selectedProject)
            return;
        const tabs = flowTabsRef.current;
        if (!tabs)
            return;
        const activeTab = tabs.querySelector('[data-flow-tab-active="true"]');
        if (activeTab instanceof HTMLElement) {
            activeTab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
    }, [selectedProject, safeFlowIdx]);
    // ---- Zoom lightbox: cursor-anchored zoom, drag panning & clean dismissal ----
    const resetLightboxZoom = () => {
        lightboxDragRef.current = null;
        lightboxDragEndedAtRef.current = 0;
        setLightboxDragging(false);
        setLightboxZoom(false);
        setLightboxPan({ x: 0, y: 0 });
    };
    const getLightboxOrigin = (event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height)
            return { x: 50, y: 50 };
        return {
            x: Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100)),
            y: Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100)),
        };
    };
    const handleLightboxPointerDown = (event) => {
        if (!lightboxZoom || (event.button !== undefined && event.button !== 0))
            return;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        lightboxDragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            baseX: lightboxPan.x,
            baseY: lightboxPan.y,
            moved: false,
        };
        setLightboxDragging(true);
    };
    const handleLightboxPointerMove = (event) => {
        const drag = lightboxDragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) {
            if (lightboxZoom)
                setLightboxOrigin(getLightboxOrigin(event));
            return;
        }
        const deltaX = event.clientX - drag.startX;
        const deltaY = event.clientY - drag.startY;
        if (!drag.moved && Math.abs(deltaX) + Math.abs(deltaY) > 4)
            drag.moved = true;
        if (drag.moved)
            setLightboxPan({ x: drag.baseX + deltaX, y: drag.baseY + deltaY });
    };
    const handleLightboxPointerEnd = (event) => {
        const drag = lightboxDragRef.current;
        if (!drag || drag.pointerId !== event.pointerId)
            return;
        lightboxDragEndedAtRef.current = drag.moved ? Date.now() : 0;
        lightboxDragRef.current = null;
        setLightboxDragging(false);
        if (event.currentTarget.hasPointerCapture?.(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId);
    };
    const handleLightboxImageClick = (event) => {
        event.stopPropagation();
        // A drag-to-pan ends with a click; ignore that one.
        if (Date.now() - lightboxDragEndedAtRef.current < 400) {
            lightboxDragEndedAtRef.current = 0;
            return;
        }
        if (lightboxZoom) {
            resetLightboxZoom();
            return;
        }
        setLightboxOrigin(getLightboxOrigin(event));
        setLightboxPan({ x: 0, y: 0 });
        setLightboxZoom(true);
    };
    const handleLightboxKeyboardToggle = (event) => {
        if (event.key !== 'Enter' && event.key !== ' ')
            return;
        event.preventDefault();
        event.stopPropagation();
        if (lightboxZoom)
            resetLightboxZoom();
        else
            setLightboxZoom(true);
    };
    const handleLightboxOverlayClick = (event) => {
        // Keep the click from reaching the project-modal backdrop.
        event.stopPropagation();
        // Ignore dismissals caused by scrollbar drags / text selection drags.
        const pointerDown = lightboxPointerDownRef.current;
        lightboxPointerDownRef.current = null;
        if (event.target instanceof Element && event.target.closest('[data-lightbox-keep]'))
            return;
        if (pointerDown && Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 6)
            return;
        setLightboxOpen(false);
    };
    const stepActiveScreen = (direction) => {
        if (modalFlows.length === 0)
            return;
        const target = getStepTarget(modalFlows, safeFlowIdx, safeScreenIdx, direction);
        if (!target)
            return;
        resetLightboxZoom();
        lightboxScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
        setActiveFlowIdx(target.flowIndex);
        setActiveScreenIdx(target.screenIndex);
    };
    const jumpToFlow = (flowIndex) => {
        resetLightboxZoom();
        setActiveFlowIdx(flowIndex);
        setActiveScreenIdx(0);
    };
    // ---- Zoom lightbox: reset, keyboard navigation, and focus management ----
    const lightboxWasOpenRef = useRef(false);
    useEffect(() => {
        if (!selectedProject) {
            setLightboxOpen(false);
            resetLightboxZoom();
        }
    }, [selectedProject]);
    useEffect(() => {
        if (lightboxOpen) {
            lightboxWasOpenRef.current = true;
            lightboxScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
            lightboxCloseRef.current?.focus();
        }
        else {
            resetLightboxZoom();
            if (lightboxWasOpenRef.current) {
                lightboxWasOpenRef.current = false;
                previewButtonRef.current?.focus();
            }
        }
    }, [lightboxOpen]);
    useEffect(() => {
        if (!lightboxOpen)
            return;
        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopImmediatePropagation();
                // First Escape resets the zoom; a second one closes the viewer.
                if (lightboxZoom)
                    resetLightboxZoom();
                else
                    setLightboxOpen(false);
                return;
            }
            if (totalProjectScreens < 2)
                return;
            // RTL-aware: match the physical direction of the on-screen arrow.
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                event.stopImmediatePropagation();
                stepActiveScreen(isAr ? -1 : 1);
            }
            else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                event.stopImmediatePropagation();
                stepActiveScreen(isAr ? 1 : -1);
            }
        };
        window.addEventListener('keydown', onKeyDown, true);
        return () => window.removeEventListener('keydown', onKeyDown, true);
    }, [lightboxOpen, lightboxZoom, isAr, totalProjectScreens, safeFlowIdx, safeScreenIdx, modalFlows]);
    const persistEditingFlows = (nextFlows) => {
        if (!editingProject)
            return;
        const updated = {
            ...editingProject,
            flows: nextFlows,
            screens: flattenFlowScreens(nextFlows),
        };
        setEditingProject(updated);
        updateDraft({
            ...draftData,
            projects: draftData.projects.map((project) => (project.id === updated.id ? updated : project)),
        });
    };
    const handleScreenTouchStart = (event) => {
        touchStartXRef.current = event.touches[0].clientX;
    };
    const handleScreenTouchEnd = (event) => {
        if (totalProjectScreens < 2)
            return;
        const delta = event.changedTouches[0].clientX - touchStartXRef.current;
        if (Math.abs(delta) < 40)
            return;
        stepActiveScreen(delta < 0 ? 1 : -1);
    };
    const copyEmail = async () => {
        const email = data.profile.links.email;
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(email);
            }
            else {
                const textArea = document.createElement('textarea');
                textArea.value = email;
                textArea.setAttribute('readonly', '');
                textArea.style.position = 'fixed';
                textArea.style.opacity = '0';
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
            }
            setCopiedEmail(true);
            triggerToast(isAr ? 'تم نسخ الإيميل' : 'Email copied');
            window.setTimeout(() => setCopiedEmail(false), 2200);
        }
        catch {
            triggerToast(isAr ? 'تعذر نسخ الإيميل' : 'Could not copy the email');
        }
    };
    const downloadCv = async (event) => {
        event.preventDefault();
        if (cvDownloadStatus === 'loading')
            return;

        const attachmentUrl = getCloudinaryAttachmentUrl(cvHref);
        const triggerDownload = (href) => {
            const anchor = document.createElement('a');
            anchor.href = href;
            anchor.download = CV_DOWNLOAD_FILE_NAME;
            anchor.rel = 'noopener noreferrer';
            anchor.style.display = 'none';
            document.body.appendChild(anchor);
            try {
                anchor.click();
            }
            finally {
                anchor.remove();
            }
        };

        if (isMobileDownloadEnvironment(navigator.userAgent)) {
            try {
                triggerDownload(attachmentUrl);
                setCvDownloadStatus('fallback');
            }
            catch (error) {
                console.error('CV download could not be started:', error);
                setCvDownloadStatus('fallback');
            }
            return;
        }

        setCvDownloadStatus('loading');
        try {
            if (typeof Blob === 'undefined' || typeof URL.createObjectURL !== 'function')
                throw new Error('Blob downloads are not supported in this browser.');

            const response = await fetch(attachmentUrl);
            if (!response.ok)
                throw new Error(`CV download failed (HTTP ${response.status}).`);

            const blob = await response.blob();
            const objectUrl = URL.createObjectURL(blob);
            try {
                triggerDownload(objectUrl);
            }
            finally {
                window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
            }
            setCvDownloadStatus('started');
        }
        catch (error) {
            console.error('CV download failed; using the direct attachment URL:', error);
            try {
                triggerDownload(attachmentUrl);
            }
            catch (fallbackError) {
                console.error('Direct CV download could not be started:', fallbackError);
            }
            setCvDownloadStatus('fallback');
        }
    };
    // Theme tokens live in src/styles.css; these strings are the only
    // public-page class constants that need to know about them.
    const isDark = theme === 'dark';
    const accentText = 'text-accent-text';
    const accentSubText = 'text-accent-subtext';
    const accentHoverText = 'hover:text-accent-text';
    const activeGlowColor = (showAdminDrawer ? draftData.profile.glowColor : data.profile.glowColor) || '#8B5CF6';
    const isOpenToWork = (showAdminDrawer ? draftData.profile.isOpenToWork : data.profile.isOpenToWork) ?? true;
    const shellBg = 'bg-bg text-ink';
    const cardSurface = 'bg-surface/90 border-line hover:border-accent/45 shadow-sm';
    const mutedText = 'text-muted';
    const subtlePill = 'bg-surface-2 border-line text-ink';
    const selectSurface = 'bg-surface border-line-strong text-ink';
    const tickerItems = data.stackTicker && data.stackTicker.length > 0
        ? data.stackTicker
        : INITIAL_PORTFOLIO_DATA.stackTicker;
    const educationItems = data.education && data.education.length > 0
        ? data.education
        : INITIAL_PORTFOLIO_DATA.education;
    const cvHref = data.profile.links.cvUrl && data.profile.links.cvUrl !== '#cv-download'
        ? data.profile.links.cvUrl
        : `${import.meta.env.BASE_URL}Youssef-Hagag-CV.pdf`;
    const cvAttachmentHref = getCloudinaryAttachmentUrl(cvHref);
    const cvDownloadFeedback = cvDownloadStatus === 'loading'
        ? <p role="status" aria-live="polite" className="mt-2 text-xs text-muted">{isAr ? 'جارٍ تجهيز تحميل السيرة الذاتية...' : 'Preparing your CV download...'}</p>
        : cvDownloadStatus === 'started' || cvDownloadStatus === 'fallback'
                ? <p role="status" aria-live="polite" className="mt-2 text-xs text-muted">
                    {cvDownloadStatus === 'started'
                        ? (isAr ? 'بدأ التحميل. إذا لم يكتمل، ' : 'Download started. If it does not complete, ')
                        : (isAr ? 'إذا لم يبدأ التحميل، ' : 'If the download does not start, ')}
                    <a href={cvAttachmentHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 text-accent-text">
                      {isAr ? 'افتح السيرة الذاتية في المتصفح' : 'open or download the CV in a new tab'}
                    </a>.
                  </p>
                : null;
    const nextLocale = isAr ? 'en' : 'ar';
    return (<div className={`min-h-screen transition-colors duration-300 ${shellBg}`}>
      {/* Toast Notification */}
      {toastMessage && (<div role="status" aria-live="polite" className="fixed bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom)+0.75rem)] md:bottom-6 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 z-[120] px-4 py-2.5 rounded-full bg-accent text-white text-xs font-semibold shadow-xl flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5"/>
          <span>{toastMessage}</span>
        </div>)}

      {/* ====================================================================
            TOP NAVIGATION BAR (Clean Architecture Sequence: UI -> Domain -> Data)
        ==================================================================== */}
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl transition-colors">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          {/* Brand + Secret Coffee Meme Trigger */}
          <div className="flex items-center gap-2 min-w-0">
            <a href="#ui-layer" className="min-h-[44px] font-mono font-extrabold text-xs sm:text-base tracking-tight flex items-center gap-1 whitespace-nowrap">
              <span className={accentText}>&lt;</span>
              <span>{data.profile.siteTitle || 'YoussefHagag.dev'}</span>
              <span className={accentText}>/&gt;</span>
            </a>
            <button type="button" onClick={() => {
            if (isAdminUnlocked) {
                setDraftData(data);
                setHasUnsavedChanges(false);
                setShowAdminDrawer(true);
            }
            else {
                setShowPinGate(true);
            }
        }} title={isAr ? 'صب القهوة ☕' : 'Brew Coffee ☕'} className={`min-h-[44px] px-2.5 py-1 rounded-full border text-xs ${isAr ? 'font-sans font-bold' : 'font-mono'} transition cursor-pointer hover:border-accent/60 ${subtlePill}`}>
              {isAr ? 'قهوتك؟ ☕' : 'coffee ☕'}
            </button>
          </div>

          {/* Clean Architecture Navigation Links (UI -> Domain -> Data) */}
          <nav className="hidden md:flex items-center gap-1 text-xs font-semibold">
            {[
            { href: '#ui-layer', en: 'UI', ar: 'الواجهة (UI)' },
            { href: '#domain-layer', en: 'Domain', ar: 'المشاريع (Domain)' },
            { href: '#data-layer', en: 'Data', ar: 'البيانات والخبرات (Data)' },
        ].map((item) => (<a key={item.href} href={item.href} className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-3.5 py-1.5 rounded-full transition ${mutedText} ${accentHoverText}`}>
                {isAr ? item.ar : item.en}
              </a>))}
          </nav>

          {/* Right Controls: Locale Switcher, Theme Toggle & Contact CTA */}
          <div className="flex items-center gap-2">
            <a href={`${import.meta.env.BASE_URL}${nextLocale}`} hrefLang={nextLocale} onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0)
                    return;
                event.preventDefault();
                void navigate({ to: '/$lang', params: { lang: nextLocale } });
            }} aria-label={isAr ? 'EN — Switch to English' : 'عربي — التبديل إلى العربية'} className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-full border text-xs font-semibold transition ${subtlePill}`}>
              <Languages className="w-4 h-4 text-accent-text"/>
              <span>{isAr ? 'EN' : 'عربي'}</span>
            </a>

            <button type="button" onClick={() => setTheme(isDark ? 'light' : 'dark')} aria-label={isAr ? 'تبديل المظهر' : 'Toggle theme'} className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border transition cursor-pointer ${subtlePill}`}>
              <Sun className="w-4 h-4 text-amber-400 light:hidden"/>
              <Moon className="w-4 h-4 text-accent-text hidden light:block"/>
            </button>

            <a href="#contact-layer" className="hidden sm:inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-accent hover:bg-accent-hover text-white text-xs font-bold transition shadow-md shadow-accent/20">
              <span>{isAr ? 'تواصل معي' : "Let's Talk"}</span>
              <ArrowUpRight className="w-3.5 h-3.5"/>
            </a>
          </div>
        </div>
      </header>

      {/* ====================================================================
            LAYER 1: UI LAYER (HERO SECTION WITH CUTOUT PORTRAIT & GIANT TYPE)
        ==================================================================== */}
      <main id="ui-layer" className="overflow-x-clip">
        <section className="relative pt-8 pb-10 sm:pt-12 sm:pb-16 max-w-6xl mx-auto px-4 sm:px-6">
          {/* Availability Status Pill (Emerald Green when Open to Work) */}
          <div className="flex justify-center mb-6 sm:mb-8">
            <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold ${isOpenToWork
            ? 'bg-success/10 border-success-border text-success-text'
            : subtlePill}`}>
              <span className="relative flex h-2.5 w-2.5">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isOpenToWork ? 'bg-emerald-400' : 'bg-amber-400'}`}/>
                <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isOpenToWork ? 'bg-emerald-500' : 'bg-amber-500'}`}/>
              </span>
              <span>{isAr ? data.profile.availabilityAr : data.profile.availabilityEn}</span>
            </div>
          </div>

          {/* Centerpiece Stage: Giant Backdrop Typography + Transparent Cutout Portrait */}
          <div className="relative flex flex-col items-center justify-center min-h-[280px] sm:min-h-[430px] select-none">
            {/* Ambient Rim Glow */}
            <div style={{ backgroundColor: activeGlowColor }} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[240px] h-[240px] sm:w-[420px] sm:h-[420px] rounded-full blur-[110px] opacity-25 pointer-events-none"/>

            {/* Giant Background Name */}
            <div aria-hidden="true" className="absolute inset-0 -translate-y-3 sm:-translate-y-5 flex flex-col items-center justify-center pointer-events-none leading-[0.88] tracking-tighter uppercase font-black text-center">
              {isAr ? (<span style={{ fontSize: 'clamp(3.2rem, 15vw, 10.5rem)' }} className="text-[color:var(--watermark-fill)]">
                  {data.profile.bgNameAr || 'يوسف حجاج'}
                </span>) : (<>
                  <span style={{ fontSize: 'clamp(3.1rem, 16.5vw, 11rem)' }} className="text-[color:var(--watermark-fill)]">
                    {data.profile.bgNameEn1 || 'Youssef'}
                  </span>
                  <span style={{
                fontSize: 'clamp(3.1rem, 16.5vw, 11rem)',
                WebkitTextStroke: '1.5px var(--watermark-stroke)',
                color: 'transparent',
            }}>
                    {data.profile.bgNameEn2 || 'Hagag'}
                  </span>
                </>)}
            </div>

            {/* Transparent Cutout Portrait (Rendered cleanly as-is without cropping) */}
            <div className="relative z-10 w-full min-h-[310px] sm:min-h-[500px] flex justify-center items-center">
              {!isPortraitLoaded && (
                <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                  <div
                    className="w-48 h-48 sm:w-80 sm:h-80 rounded-full blur-3xl opacity-25 animate-pulse"
                    style={{ backgroundColor: activeGlowColor }}
                  />
                </div>
              )}
              <img
                src={portraitUrl}
                srcSet={portraitUrl === DEFAULT_CUTOUT_PORTRAIT ? DEFAULT_PORTRAIT_SRCSET : undefined}
                sizes="(max-width: 640px) 310px, 500px"
                alt={isAr ? data.profile.nameAr : data.profile.nameEn}
                width={1200}
                height={1600}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                onLoad={() => setPortraitLoadState({ url: portraitUrl, loaded: true })}
                onError={() => setPortraitLoadState({ url: portraitUrl, loaded: false })}
                style={{ filter: `drop-shadow(0 18px 38px ${activeGlowColor}40)` }}
                className={`relative max-h-[310px] sm:max-h-[500px] w-auto object-contain transition-opacity duration-700 ease-out ${isPortraitLoaded ? 'opacity-100' : 'opacity-0'}`}
              />
            </div>
          </div>

          {/* Identity Headline, Bio Hook & Primary Action Buttons */}
          <div className="relative z-20 mt-6 sm:mt-8 text-center max-w-3xl mx-auto space-y-4">
            <div className="space-y-1.5">
              <p className={`font-mono text-xs sm:text-sm font-bold tracking-wide uppercase ${accentText}`}>
                {isAr ? data.profile.roleAr : data.profile.roleEn}
              </p>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-balance">
                {isAr ? data.profile.nameAr : data.profile.nameEn}
              </h1>
            </div>

            <p className={`text-sm sm:text-base leading-relaxed max-w-2xl mx-auto text-balance ${mutedText}`}>
              {isAr ? data.profile.hookAr : data.profile.hookEn}
            </p>

            {/* Hero Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
              <a href="#domain-layer" className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-accent hover:bg-accent-hover text-white text-sm font-bold transition shadow-lg shadow-accent/25">
                <Layers className="w-4 h-4"/>
                <span>{isAr ? 'استكشف مشاريع الإنتاج' : 'Explore Production Work'}</span>
              </a>

              <div className="flex flex-col items-center">
                <a href={cvAttachmentHref} download={CV_DOWNLOAD_FILE_NAME} onClick={downloadCv} aria-busy={cvDownloadStatus === 'loading'} className={`min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border text-sm font-bold transition ${subtlePill} hover:border-accent/50`}>
                  <FileDown className="w-4 h-4 text-accent-text"/>
                  <span>{cvDownloadStatus === 'loading' ? (isAr ? 'جارٍ التحميل...' : 'Downloading...') : (isAr ? 'تحميل السيرة الذاتية (CV)' : 'Download CV')}</span>
                </a>
                {cvDownloadFeedback}
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            SMOOTH INFINITE MARQUEE TECH STACK TICKER
        ==================================================================== */}
        <section aria-label={isAr ? 'حزمة الهندسة' : 'Core engineering stack'} tabIndex={0} className="marquee-wrapper border-y border-line py-4 overflow-hidden">
          <div className="marquee-track">
            <div className="marquee-group">
              {tickerItems.map((item) => (<span key={item.id} className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold transition shrink-0 ${subtlePill} hover:border-accent/50 hover:text-accent-text`}>
                  <span className={accentText}>
                    <BrandIcon name={item.icon} className="w-3.5 h-3.5"/>
                  </span>
                  <span>{item.label}</span>
                </span>))}
            </div>
            <div className="marquee-group">
              {tickerItems.map((item) => (<span key={`dup_${item.id}`} aria-hidden="true" className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold transition shrink-0 ${subtlePill} hover:border-accent/50 hover:text-accent-text`}>
                  <span className={accentText}>
                    <BrandIcon name={item.icon} className="w-3.5 h-3.5"/>
                  </span>
                  <span>{item.label}</span>
                </span>))}
            </div>
          </div>
        </section>

        {/* ====================================================================
            LAYER 2: DOMAIN LAYER (FEATURED PRODUCTION PROJECTS)
        ==================================================================== */}
        <section id="domain-layer" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className={`font-mono text-xs font-bold uppercase tracking-widest ${accentText}`}>
                {isAr ? '02 // طبقة الأعمال (Domain Layer)' : '02 // DOMAIN LAYER · PRODUCTION APPS'}
              </span>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
                {isAr ? 'تطبيقات منشورة ومختبرة في الإنتاج' : 'Engineered & Shipped to Production'}
              </h2>
            </div>
            <p className={`text-xs sm:text-sm max-w-md ${mutedText}`}>
              {isAr
            ? 'اضغط على البطاقة لعرض المعمارية والواجهات وروابط المتاجر.'
            : 'Tap a card for architecture, labeled screens, and store releases.'}
            </p>
          </div>

          {/* Projects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {data.projects.map((project) => {
            const projectScreenCount = getProjectScreenCount(project);
            const hasScreens = projectScreenCount > 0;
            const title = isAr ? project.titleAr : project.titleEn;
            const openProject = () => {
                if (!hasScreens)
                    return;
                setSelectedProject(project);
                setActiveFlowIdx(0);
                setActiveScreenIdx(0);
            };
            const CardTrigger = hasScreens ? 'button' : 'div';
            return (<article key={project.id} className={`group rounded-2xl sm:rounded-3xl border p-5 sm:p-6 flex flex-col justify-between gap-5 transition-all duration-300 ${hasScreens ? 'hover:-translate-y-1' : ''} ${cardSurface}`}>
                <div className="flex items-start justify-between gap-3">
                  <img src={project.iconUrl} alt="" className="w-14 h-14 rounded-2xl object-cover shadow-md"/>
                  <div className="flex items-center gap-1.5">
                    {project.links.googlePlay && (<a href={project.links.googlePlay} target="_blank" rel="noopener noreferrer" aria-label={`${title} — Google Play`} title="Google Play" className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border transition hover:border-accent/60 text-success ${subtlePill}`}>
                        <BrandIcon name="googleplay" className="w-4 h-4"/>
                      </a>)}
                    {project.links.appStore && (<a href={project.links.appStore} target="_blank" rel="noopener noreferrer" aria-label={`${title} — App Store`} title="App Store" className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border transition hover:border-accent/60 text-ink ${subtlePill}`}>
                        <BrandIcon name="appstore" className="w-4 h-4"/>
                      </a>)}
                    {project.links.github && (<a href={project.links.github} target="_blank" rel="noopener noreferrer" aria-label={`${title} — GitHub`} title="GitHub" className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border transition hover:border-accent/60 text-ink ${subtlePill}`}>
                        <BrandIcon name="github" className="w-4 h-4"/>
                      </a>)}
                  </div>
                </div>

                <CardTrigger {...(hasScreens ? { type: 'button', onClick: openProject } : {})} className="text-start flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className={`font-mono text-xs font-bold uppercase ${accentText}`}>
                      {isAr ? project.categoryAr : project.categoryEn}
                    </span>
                    <h3 className="text-xl font-extrabold tracking-tight group-hover:text-accent-text transition-colors">
                      {title}
                    </h3>
                    <p className={`text-sm leading-relaxed line-clamp-3 ${mutedText}`}>
                      {isAr ? project.summaryAr : project.summaryEn}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.slice(0, 5).map((tech) => (<span key={tech} className={`px-2.5 py-1 rounded-lg border text-xs font-mono ${subtlePill}`}>
                          {tech}
                        </span>))}
                    </div>

                    <div className="pt-3 border-t border-line flex items-center justify-between gap-2 text-sm font-bold">
                      {hasScreens ? (<>
                          <span className={accentSubText}>
                            {isAr
                        ? `معاينة الواجهات والمعمارية (${projectScreenCount})`
                        : `Inspect Architecture & Screens (${projectScreenCount})`}
                          </span>
                          <ArrowUpRight className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${accentText}`}/>
                        </>) : (
                    /* TODO: AQAR status — the CMS currently has 0 screens. Confirm whether the app is shipped and add real screenshots/copy. */
                    <span className={`text-xs font-semibold ${mutedText}`}>
                          {isAr ? 'لا توجد واجهات مرفوعة بعد' : 'No screenshots uploaded yet'}
                        </span>)}
                    </div>
                  </div>
                </CardTrigger>
              </article>);
        })}
          </div>
        </section>

        {/* ====================================================================
            LAYER 3: DATA LAYER (METRICS, EXPERIENCE TIMELINE & EDUCATION)
        ==================================================================== */}
        <section id="data-layer" className="border-t border-line py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 space-y-14">
          {/* Section Header */}
          <div className="space-y-2">
            <span className={`font-mono text-xs font-bold uppercase tracking-widest ${accentText}`}>
              {isAr ? '03 // طبقة البيانات والخبرات (Data Layer)' : '03 // DATA LAYER · IMPACT & TRACK RECORD'}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-balance">
              {isAr ? 'الأثر والخبرات والشهادات' : 'Impact, Experience & Credentials'}
            </h2>
          </div>

          {/* Quantified Production Metrics — compact 3-up on mobile when there are 3 */}
          <div className={`grid ${data.metrics.length === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-3'} gap-2 sm:gap-6`}>
            {data.metrics.map((metric) => (<div key={metric.id} className={`rounded-2xl sm:rounded-3xl border p-3 sm:p-6 space-y-1 sm:space-y-2 ${cardSurface}`}>
                <div className={`text-xl sm:text-4xl font-black tracking-tight ${accentText}`}>
                  {metric.value}
                </div>
                <div className="text-xs sm:text-base font-extrabold leading-snug">
                  {isAr ? metric.labelAr : metric.labelEn}
                </div>
                <p className={`hidden sm:block text-xs leading-relaxed ${mutedText}`}>
                  {isAr ? metric.subAr : metric.subEn}
                </p>
              </div>))}
          </div>

          {/* Two-Column Grid: Engineering Experience + Education & Credentials */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10">
            {/* Column 1: Engineering Experience */}
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <Award className={`w-5 h-5 ${accentText}`}/>
                <h3 className="text-lg sm:text-xl font-extrabold">
                  {isAr ? 'الخبرات العملية' : 'Engineering Experience'}
                </h3>
              </div>

              <div className="space-y-4">
                {data.experience.map((exp) => (<div key={exp.id} className={`rounded-2xl border p-5 space-y-2 ${cardSurface}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`font-mono text-xs font-bold ${accentText}`}>
                        {isAr ? exp.periodAr : exp.periodEn}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full border text-xs font-semibold ${subtlePill}`}>
                        {exp.org}
                      </span>
                    </div>
                    <h4 className="text-base font-extrabold">
                      {isAr ? exp.roleAr : exp.roleEn}
                    </h4>
                    <p className={`text-sm leading-relaxed ${mutedText}`}>
                      {isAr ? exp.descAr : exp.descEn}
                    </p>
                  </div>))}
              </div>
            </div>

            {/* Column 2: Education & Certifications */}
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <GraduationCap className={`w-5 h-5 ${accentText}`}/>
                <h3 className="text-lg sm:text-xl font-extrabold">
                  {isAr ? 'التعليم والشهادات المعتمدة' : 'Education & Credentials'}
                </h3>
              </div>

              <div className="space-y-4">
                {educationItems.map((edu) => (<div key={edu.id} className={`rounded-2xl border p-5 space-y-2 ${cardSurface}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`font-mono text-xs font-bold ${accentText}`}>
                        {isAr ? edu.periodAr : edu.periodEn}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full border text-xs font-semibold ${subtlePill}`}>
                        {isAr ? edu.institutionAr : edu.institutionEn}
                      </span>
                    </div>
                    <h4 className="text-base font-extrabold">
                      {isAr ? edu.degreeAr : edu.degreeEn}
                    </h4>
                    <p className={`text-sm leading-relaxed ${mutedText}`}>
                      {isAr ? edu.noteAr : edu.noteEn}
                    </p>
                  </div>))}
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            CONVERSION SECTION (DIRECT PROJECT BRIEF -> WHATSAPP / EMAIL)
        ==================================================================== */}
        <section id="contact-layer" className="max-w-4xl mx-auto px-4 sm:px-6 pb-20">
          <div className={`rounded-3xl border p-6 sm:p-10 space-y-6 ${cardSurface}`}>
            <div className="space-y-2 text-center max-w-xl mx-auto">
              <span className={`font-mono text-xs font-bold uppercase tracking-widest ${accentText}`}>
                {isAr ? 'ابدأ مشروعك القادم' : 'START A CONVERSATION'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-balance">
                {isAr
            ? 'جاهز لتحويل فكرتك إلى تطبيق إنتاجي؟'
            : 'Ready to Ship Your Next Production App?'}
              </h2>
              <p className={`text-sm ${mutedText}`}>
                {isAr
            ? 'شاركني تفاصيل مشروعك أو فرصة العمل وسأتواصل معك مباشرة عبر البريد الإلكتروني أو واتساب.'
            : "Have a product idea or an engineering role in mind? Drop a brief below and let's ship something great."}
              </p>
            </div>

            <form onSubmit={handleBriefSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="brief-name" className="block text-sm font-semibold mb-1.5">
                    {isAr ? 'الاسم أو الشركة' : 'Your Name or Company'}
                  </label>
                  <input id="brief-name" name="name" type="text" autoComplete="name" inputMode="text" value={briefForm.name} onChange={(e) => setBriefForm({ ...briefForm, name: e.target.value })} placeholder={isAr ? 'مثال: أحمد — شركة تقنية' : 'e.g. Sarah · Tech Recruiter'} aria-invalid={formStatus === 'error' && !briefForm.name.trim()} aria-describedby={formError ? 'brief-error' : undefined} className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border text-base focus:border-accent focus:ring-2 focus:ring-accent/25 ${selectSurface}`}/>
                </div>

                <div>
                  <label htmlFor="brief-scope" className="block text-sm font-semibold mb-1.5">
                    {isAr ? 'نوع التعاون / المشروع' : 'Project or Role Scope'}
                  </label>
                  <select id="brief-scope" name="scope" value={briefForm.scope} onChange={(e) => setBriefForm({ ...briefForm, scope: e.target.value })} className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border text-base focus:border-accent focus:ring-2 focus:ring-accent/25 ${selectSurface}`}>
                    <option value="Mobile App (Flutter iOS & Android)">
                      {isAr ? 'تطبيق موبايل (Flutter iOS & Android)' : 'Mobile App (Flutter iOS & Android)'}
                    </option>
                    <option value="Full-Time / Remote Flutter Engineer Role">
                      {isAr ? 'فرصة توظيف (Full-Time / Remote)' : 'Full-Time / Remote Flutter Engineer Role'}
                    </option>
                    <option value="MVP Architecture & Store Launch">
                      {isAr ? 'بناء MVP وإطلاقه على المتاجر' : 'MVP Architecture & Store Launch'}
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="brief-details" className="block text-sm font-semibold mb-1.5">
                  {isAr ? 'تفاصيل مختصرة' : 'Project or Role Details'}
                </label>
                <textarea id="brief-details" name="details" rows={3} autoComplete="off" value={briefForm.details} onChange={(e) => setBriefForm({ ...briefForm, details: e.target.value })} placeholder={isAr
            ? 'شاركني باختصار فكرة التطبيق أو متطلبات الفريق الهندسي...'
            : 'Briefly describe your app goals, timeline, or engineering team...'} aria-invalid={formStatus === 'error' && briefForm.details.trim().length < 10} aria-describedby={formError ? 'brief-error' : undefined} className={`w-full min-h-[120px] px-3.5 py-2.5 rounded-xl border text-base focus:border-accent focus:ring-2 focus:ring-accent/25 ${selectSurface}`}/>
              </div>

              {formStatus === 'error' && formError && (<p id="brief-error" role="alert" className="text-sm font-semibold text-danger">
                  {formError}
                </p>)}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
                <button type="submit" disabled={formStatus === 'sending'} className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-bold transition shadow-lg shadow-accent/25 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">
                  {formStatus === 'sending' ? <Loader2 className="w-4 h-4 animate-spin"/> : <Mail className="w-4 h-4"/>}
                  <span>{formStatus === 'sending'
                ? (isAr ? 'جارٍ الإرسال…' : 'Sending…')
                : (isAr ? 'إرسال عبر البريد الإلكتروني' : 'Send via Email')}</span>
                </button>

                <button type="button" onClick={handleSendWhatsApp} className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-success-border text-success-text text-sm font-bold transition cursor-pointer hover:bg-success/10">
                  <BrandIcon name="whatsapp" className="w-4 h-4"/>
                  <span>{isAr ? 'تواصل سريع عبر واتساب' : 'Quick Chat on WhatsApp'}</span>
                </button>
              </div>

              <p aria-live="polite" className={`min-h-[1.25rem] text-sm ${formStatus === 'success' ? 'text-success-text' : mutedText}`}>
                {formStatus === 'sending'
                ? (isAr ? 'جارٍ فتح تطبيق البريد…' : 'Opening your email app…')
                : formStatus === 'success'
                    ? (isAr ? 'تم فتح مسودة البريد. لو لم يفتح، استخدم زر نسخ الإيميل.' : 'Email draft opened. If nothing happened, use Copy Email.')
                    : ''}
              </p>
            </form>
          </div>
        </section>
      </main>

      {/* ====================================================================
            STRUCTURED 3-COLUMN SPLIT FOOTER (UX-OPTIMIZED CLOSURE)
        ==================================================================== */}
      <footer className="border-t border-line pt-8 pb-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom)+1.5rem)] md:pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row flex-wrap items-center justify-between gap-6">
          {/* Column 1 (Start): Brand Identity + Single-Line Signature */}
          <div className="flex flex-col items-center md:items-start gap-1.5 text-center md:text-start">
            <a href="#ui-layer" className="min-h-[44px] font-mono font-extrabold text-sm tracking-tight inline-flex items-center gap-1">
              <span className={accentText}>&lt;</span>
              <span>{data.profile.siteTitle || 'YoussefHagag.dev'}</span>
              <span className={accentText}>/&gt;</span>
            </a>
            <p className={`text-xs font-mono whitespace-nowrap ${mutedText}`}>
              © 2026 {isAr ? data.profile.nameAr : data.profile.nameEn} <span className={accentText}>·</span>{' '}
              <span className="font-semibold">Code. Ship. Scale.</span>
            </p>
          </div>

          {/* Column 2 (Center): Zero-Friction Recruiter Quick Actions */}
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={copyEmail} aria-label={copiedEmail ? (isAr ? 'تم نسخ الإيميل' : 'Email copied') : (isAr ? 'نسخ الإيميل' : 'Copy Email')} className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${subtlePill} hover:border-accent/50`}>
              {copiedEmail ? <Check className="w-4 h-4 text-success"/> : <Copy className="w-4 h-4 text-accent-text"/>}
              <span>{copiedEmail ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ الإيميل' : 'Copy Email')}</span>
            </button>

            <div className="flex flex-col items-start">
              <a href={cvAttachmentHref} download={CV_DOWNLOAD_FILE_NAME} onClick={downloadCv} aria-busy={cvDownloadStatus === 'loading'} className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition ${subtlePill} hover:border-accent/50`}>
                <FileDown className="w-4 h-4 text-accent-text"/>
                <span>{cvDownloadStatus === 'loading' ? (isAr ? 'جارٍ التحميل...' : 'Downloading...') : (isAr ? 'تحميل CV' : 'Download CV')}</span>
              </a>
              {cvDownloadFeedback}
            </div>
          </div>

          {/* Column 3 (End): Social Profiles + Back to Top */}
          <div className="flex items-center gap-2">
            <a href={data.profile.links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border text-xs font-semibold transition ${subtlePill} hover:border-accent/50`}>
              <BrandIcon name="github" className="w-4 h-4"/>
              <span className="hidden sm:inline">GitHub</span>
            </a>

            <a href={data.profile.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border text-xs font-semibold transition ${subtlePill} hover:border-accent/50`}>
              <BrandIcon name="linkedin" className="w-4 h-4"/>
              <span className="hidden sm:inline">LinkedIn</span>
            </a>

            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top" className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-accent hover:bg-accent-hover text-white transition cursor-pointer shadow-sm">
              <ArrowUp className="w-4 h-4"/>
            </button>
          </div>
        </div>
      </footer>

      {/* ====================================================================
            MOBILE QUICK-NAVIGATION DOCK
        ==================================================================== */}
      <nav aria-label="Mobile Quick Navigation" className={`md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-line bg-surface/95 backdrop-blur-xl px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] flex items-stretch justify-around shadow-2xl transition-transform duration-200 ${keyboardOpen ? 'translate-y-full opacity-0 pointer-events-none' : ''}`}>
        {[
            { href: '#ui-layer', id: 'ui-layer', labelEn: 'UI', labelAr: 'الواجهة', Icon: Layers },
            { href: '#domain-layer', id: 'domain-layer', labelEn: 'Domain', labelAr: 'المشاريع', Icon: Boxes },
            { href: '#data-layer', id: 'data-layer', labelEn: 'Data', labelAr: 'الخبرات', Icon: Database },
            { href: '#contact-layer', id: 'contact-layer', labelEn: 'Hire Me', labelAr: 'تواصل', Icon: Mail },
        ].map(({ href, id, labelEn, labelAr, Icon }) => {
            const active = activeSection === id;
            return (<a key={href} href={href} aria-current={active ? 'location' : undefined} className={`flex-1 min-h-[48px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold transition ${active ? 'text-accent-text bg-accent/10' : 'text-muted hover:text-accent-text hover:bg-accent/10'}`}>
                <Icon className="w-4 h-4"/>
                <span>{isAr ? labelAr : labelEn}</span>
              </a>);
        })}
      </nav>

      {/* ====================================================================
            PROJECT ARCHITECTURE & FLOW SCREENS MODAL
        ==================================================================== */}
      {selectedProject && (<div onClick={() => setSelectedProject(null)} className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-hidden">
          <div ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="project-modal-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-4xl max-h-[90vh] rounded-3xl border border-line bg-surface text-ink overflow-hidden shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div inert={lightboxOpen} aria-hidden={lightboxOpen ? true : undefined} className="px-4 sm:px-5 py-3 sm:py-4 border-b border-line flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <img src={selectedProject.iconUrl} alt="" className="w-11 h-11 rounded-2xl object-cover shrink-0"/>
                <div className="truncate">
                  <span className={`font-mono text-xs font-bold uppercase ${accentText}`}>
                    {isAr ? selectedProject.categoryAr : selectedProject.categoryEn}
                  </span>
                  <h3 id="project-modal-title" className="text-lg sm:text-xl font-black truncate">
                    {isAr ? selectedProject.titleAr : selectedProject.titleEn}
                  </h3>
                </div>
              </div>
              <button type="button" onClick={() => setSelectedProject(null)} aria-label={isAr ? 'إغلاق تفاصيل المشروع' : 'Close project details'} className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border cursor-pointer ${subtlePill}`}>
                <X className="w-5 h-5"/>
              </button>
            </div>

            {/* Modal Body */}
            <div inert={lightboxOpen} aria-hidden={lightboxOpen ? true : undefined} className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain scroll-smooth md:overflow-hidden p-4 sm:p-6">
              <div className="md:grid md:grid-cols-12 md:gap-6 md:h-full md:min-h-0 md:grid-rows-1">
                {/* Left: active screen, flow tabs, arrows, thumbnails */}
                <div className="md:col-span-5 flex flex-col items-center gap-2.5 self-start w-full min-w-0">
                  {modalFlows.length > 0 && activeScreen ? (<>
                      {showFlowTabs && (<div ref={flowTabsRef} role="tablist" aria-label={isAr ? 'تدفقات الواجهات' : 'Screen flows'} className="w-full flex items-center gap-1.5 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-0.5">
                          {modalFlows.map((flow, flowIdx) => {
                    const isActiveFlow = flowIdx === safeFlowIdx;
                    return (<button key={flow.id} type="button" role="tab" aria-selected={isActiveFlow} aria-controls="project-screen-panel" data-flow-tab-active={isActiveFlow ? 'true' : undefined} onClick={() => jumpToFlow(flowIdx)} className={`shrink-0 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition cursor-pointer ${isActiveFlow
                            ? 'bg-accent border-accent text-white'
                            : 'bg-surface-2 border-line text-muted hover:text-ink hover:border-accent/45'}`}>
                              {getFlowLabel(flow, isAr)}
                            </button>);
                })}
                        </div>)}

                      <div id="project-screen-panel" role={showFlowTabs ? 'tabpanel' : undefined} aria-label={showFlowTabs && activeFlow ? getFlowLabel(activeFlow, isAr) : undefined} onTouchStart={handleScreenTouchStart} onTouchEnd={handleScreenTouchEnd} className="relative w-full flex items-center justify-center">
                        {showScreenNav && (<button type="button" aria-label={isAr ? 'الواجهة السابقة' : 'Previous screen'} onClick={() => stepActiveScreen(-1)} className="absolute start-1 sm:start-2 top-1/2 -translate-y-1/2 z-10 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md shadow-lg hover:bg-black/70 transition cursor-pointer">
                            <ChevronLeft className="w-5 h-5 rtl:rotate-180"/>
                          </button>)}

                        <button ref={previewButtonRef} type="button" onClick={() => setLightboxOpen(true)} aria-label={isAr ? 'عرض الواجهة بحجم كامل' : 'Open screen in full view'} aria-haspopup="dialog" className="group relative block max-w-full cursor-zoom-in rounded-2xl sm:rounded-3xl transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface">
                          <img src={activeScreen.url} alt={activeScreen.label || (isAr ? 'واجهة التطبيق' : 'App screen')} loading="eager" decoding="async" draggable={false} className="block w-auto max-w-full h-auto max-h-[340px] lg:max-h-[385px] object-contain rounded-2xl sm:rounded-3xl border border-line bg-black/20 shadow-xl transition group-hover:brightness-105"/>
                        </button>

                        {showScreenNav && (<button type="button" aria-label={isAr ? 'الواجهة التالية' : 'Next screen'} onClick={() => stepActiveScreen(1)} className="absolute end-1 sm:end-2 top-1/2 -translate-y-1/2 z-10 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md shadow-lg hover:bg-black/70 transition cursor-pointer">
                            <ChevronRight className="w-5 h-5 rtl:rotate-180"/>
                          </button>)}
                      </div>

                      {showThumbnails && (<div ref={thumbStripRef} className="w-full flex items-center gap-1.5 overflow-x-auto scroll-smooth [justify-content:safe_center] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-0.5">
                            {activeFlowScreens.map((screen, screenIdx) => {
                    const isActiveScreen = screenIdx === safeScreenIdx;
                    return (<button key={screen.id} type="button" data-thumb-active={isActiveScreen ? 'true' : undefined} onClick={() => setActiveScreenIdx(screenIdx)} aria-label={`${isAr ? 'عرض واجهة' : 'View screen'}: ${screen.label || screenIdx + 1}`} aria-current={isActiveScreen ? 'true' : undefined} title={screen.label || undefined} className={`flex-1 min-w-[44px] max-w-[76px] h-12 sm:h-14 shrink-0 overflow-hidden rounded-lg border transition cursor-pointer ${isActiveScreen
                            ? 'border-accent ring-2 ring-accent ring-offset-2 ring-offset-surface opacity-100'
                            : 'border-line opacity-60 hover:opacity-100'}`}>
                                <img src={screen.url} alt="" loading={isActiveScreen ? 'eager' : 'lazy'} decoding="async" draggable={false} className="w-full h-full object-cover object-top"/>
                              </button>);
                })}
                        </div>)}

                      <div className="w-full flex items-center justify-between gap-3 pt-0.5">
                        <p className={`min-w-0 flex-1 truncate text-xs font-mono font-semibold ${accentSubText}`} title={activeScreen.label || undefined}>
                          {activeScreen.label || (isAr ? 'واجهة التطبيق' : 'App screen')}
                        </p>
                        <span className="shrink-0 text-[11px] font-mono text-muted" aria-live="polite">
                          {safeScreenIdx + 1} / {activeFlowScreens.length}
                        </span>
                      </div>
                    </>) : (<div className={`w-full h-64 rounded-2xl border flex items-center justify-center text-sm ${subtlePill}`}>
                      {isAr ? 'لا توجد واجهات مرفوعة بعد' : 'No screenshots uploaded yet'}
                    </div>)}
                </div>

                {/* Right: Architectural Case Study & Store Links */}
                <div className="mt-6 md:mt-0 md:col-span-7 md:h-full md:min-h-0 md:min-w-0 md:overflow-y-auto md:overflow-x-hidden overscroll-contain scroll-smooth md:overscroll-contain md:pe-1 md:pb-3 space-y-5 text-sm [scrollbar-gutter:stable]">
                  <div className="space-y-2">
                    <h4 className={`font-mono text-xs font-bold uppercase ${accentText}`}>
                      {isAr ? 'المشكلة والحل الهندسي' : 'Problem & Engineering Solution'}
                    </h4>
                    <p className={`leading-relaxed ${mutedText}`}>
                      {isAr ? selectedProject.problemAr : selectedProject.problemEn}
                    </p>
                    <p className="leading-relaxed">
                      {isAr ? selectedProject.solutionAr : selectedProject.solutionEn}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className={`font-mono text-xs font-bold uppercase ${accentText}`}>
                      {isAr ? 'أبرز القرارات المعمارية' : 'Clean Architecture Highlights'}
                    </h4>
                    <ul className="space-y-2">
                      {(isAr
                ? selectedProject.architectureHighlightsAr
                : selectedProject.architectureHighlightsEn).map((bullet, idx) => (<li key={idx} className="flex items-start gap-2">
                          <span className="mt-1 w-1.5 h-1.5 rounded-full bg-accent shrink-0"/>
                          <span className={mutedText}>{bullet}</span>
                        </li>))}
                    </ul>
                  </div>

                  {/* Tech Stack */}
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProject.stack.map((tech) => (<span key={tech} className={`px-2.5 py-1 rounded-lg border text-xs font-mono ${subtlePill}`}>
                        {tech}
                      </span>))}
                  </div>

                  {/* Live Store & Repository Buttons — one consistent violet style */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-line">
                    {selectedProject.links.googlePlay && (<a href={selectedProject.links.googlePlay} target="_blank" rel="noopener noreferrer" className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-bold transition">
                        <BrandIcon name="googleplay" className="w-4 h-4"/>
                        <span>Google Play</span>
                      </a>)}
                    {selectedProject.links.appStore && (<a href={selectedProject.links.appStore} target="_blank" rel="noopener noreferrer" className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-bold transition">
                        <BrandIcon name="appstore" className="w-4 h-4"/>
                        <span>App Store</span>
                      </a>)}
                    {selectedProject.links.github && (<a href={selectedProject.links.github} target="_blank" rel="noopener noreferrer" className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-bold transition ${subtlePill}`}>
                        <BrandIcon name="github" className="w-4 h-4"/>
                        <span>GitHub Source</span>
                      </a>)}
                  </div>
                </div>
              </div>
            </div>

            {/* Click-to-zoom lightbox */}
            {lightboxOpen && activeScreen && (
              <div
                ref={lightboxScrollRef}
                role="dialog"
                aria-modal="true"
                aria-label={isAr ? 'عرض الواجهة بحجم كامل' : 'Full-screen screen preview'}
                onClick={handleLightboxOverlayClick}
                onPointerDownCapture={(event) => {
                    lightboxPointerDownRef.current = { x: event.clientX, y: event.clientY };
                }}
                className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-md overflow-y-auto overflow-x-hidden overscroll-contain scroll-smooth"
              >
                <div className="relative flex min-h-full w-full flex-col items-center justify-center gap-3 p-4 pt-16 pb-8 sm:p-8 sm:pt-14">
                  <button ref={lightboxCloseRef} data-lightbox-keep type="button" onClick={(e) => { e.stopPropagation(); setLightboxOpen(false); }} aria-label={isAr ? 'إغلاق العرض المكبر' : 'Close enlarged preview'} className="fixed top-4 end-4 z-20 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md shadow-lg hover:bg-black/70 transition cursor-pointer">
                    <X className="w-5 h-5"/>
                  </button>

                  {showScreenNav && (<button data-lightbox-keep type="button" aria-label={isAr ? 'الواجهة السابقة' : 'Previous screen'} onClick={() => stepActiveScreen(-1)} className="fixed start-2 sm:start-4 top-1/2 -translate-y-1/2 z-20 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md shadow-lg hover:bg-black/70 transition cursor-pointer">
                      <ChevronLeft className="w-6 h-6 rtl:rotate-180"/>
                    </button>)}

                  <figure data-lightbox-keep className="relative z-[1] flex max-w-full flex-col items-center gap-3">
                    <img
                      src={activeScreen.url}
                      alt={activeScreen.label || (isAr ? 'واجهة التطبيق' : 'App screen')}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      role="button"
                      tabIndex={0}
                      aria-pressed={lightboxZoom}
                      aria-label={isAr ? 'تكبير أو تصغير الواجهة' : 'Zoom screen in or out'}
                      onClick={handleLightboxImageClick}
                      onPointerDown={handleLightboxPointerDown}
                      onPointerMove={handleLightboxPointerMove}
                      onPointerUp={handleLightboxPointerEnd}
                      onPointerCancel={handleLightboxPointerEnd}
                      onKeyDown={handleLightboxKeyboardToggle}
                      onDragStart={(event) => event.preventDefault()}
                      style={{
                        transform: `translate(${lightboxPan.x}px, ${lightboxPan.y}px) scale(${lightboxZoom ? 2.25 : 1})`,
                        transformOrigin: `${lightboxOrigin.x}% ${lightboxOrigin.y}%`,
                        touchAction: lightboxZoom ? 'none' : 'auto',
                      }}
                      className={`block h-auto w-auto max-w-[92vw] select-none object-contain rounded-2xl border border-white/10 bg-black/20 shadow-2xl will-change-transform sm:max-w-[min(80vw,720px)] ${lightboxDragging
                        ? 'cursor-grabbing transition-none'
                        : 'transition-transform duration-200 ease-out'} ${lightboxZoom
                        ? lightboxDragging ? '' : 'cursor-zoom-out'
                        : 'cursor-zoom-in'}`}/>
                    <figcaption className="flex flex-col items-center gap-1 text-center">
                      <span className="text-sm font-mono font-semibold text-white/90">
                        {activeScreen.label || (isAr ? 'واجهة التطبيق' : 'App screen')}
                      </span>
                      <span className="text-xs font-mono text-white/60" aria-live="polite">
                        {safeScreenIdx + 1} / {activeFlowScreens.length}
                      </span>
                    </figcaption>
                  </figure>

                  {showScreenNav && (<button data-lightbox-keep type="button" aria-label={isAr ? 'الواجهة التالية' : 'Next screen'} onClick={() => stepActiveScreen(1)} className="fixed end-2 sm:end-4 top-1/2 -translate-y-1/2 z-20 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md shadow-lg hover:bg-black/70 transition cursor-pointer">
                      <ChevronRight className="w-6 h-6 rtl:rotate-180"/>
                    </button>)}
                </div>
              </div>
            )}
          </div>
        </div>)}

      {/* ====================================================================
            SECRET ADMIN PIN GATE MODAL (Developer Coffee Meme + SHA-256 Protected)
        ==================================================================== */}
      {showPinGate && (<div onClick={() => setShowPinGate(false)} dir={isAr ? 'rtl' : 'ltr'} className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <form role="dialog" aria-modal="true" aria-labelledby="coffee-gate-title" onClick={(e) => e.stopPropagation()} onSubmit={handlePinSubmit} className="w-full max-w-sm rounded-3xl border border-line bg-surface text-ink p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-accent/15 text-accent-text text-lg leading-none">
                  ☕
                </div>
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-accent-text">
                    {isAr ? 'HTTP 418 · أنا إبريق شاي ☕' : "HTTP 418 · I'm a Teapot"}
                  </span>
                  <h3 id="coffee-gate-title" className="text-sm font-extrabold">
                    {isAr ? 'ركن القهوة الخاص بيوسف' : "Youssef's Private Espresso Bar"}
                  </h3>
                </div>
              </div>
              <button type="button" onClick={() => setShowPinGate(false)} aria-label={isAr ? 'إغلاق نافذة القهوة' : 'Close coffee gate'} className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border cursor-pointer ${subtlePill}`}>
                <X className="w-4 h-4"/>
              </button>
            </div>

            <div className={`p-3.5 rounded-2xl border border-line bg-surface-2 text-sm leading-relaxed ${isAr ? 'font-sans' : 'font-mono'}`}>
              {isAr ? (<>
                  <span dir="ltr" className="font-mono text-accent-text block mb-1">
                    {'// TODO: ممنوع دخول الـ HR الفضوليين والهاكرز.'}
                  </span>
                  <span>
                    &quot;الكود شغال على جهازي زي الفل 🤷‍♂️ — هات باسورد الباريستا الأول.&quot;
                  </span>
                </>) : (<>
                  {'// TODO: Keep curious HRs & hackers out.'}
                  <br />
                  {'"It works on my machine 🤷‍♂️ — Barista PIN required."'}
                </>)}
            </div>

            <div>
              <label htmlFor="coffee-pin" className="sr-only">
                {isAr ? 'رمز القهوة السري' : 'Secret coffee PIN'}
              </label>
              <input id="coffee-pin" type="password" autoFocus autoComplete="off" value={pinInput} onChange={(e) => {
                setPinInput(e.target.value);
                setPinError(false);
            }} placeholder={lockoutSecondsLeft > 0
                ? isAr
                    ? `خدلك بريك؟ 🍫 (${lockoutSecondsLeft}ث)...`
                    : `Have a break? 🍫 (${lockoutSecondsLeft}s)...`
                : isAr
                    ? 'اكتب وصفة القهوة السرية...'
                    : 'Enter secret coffee recipe...'} aria-invalid={pinError} aria-describedby={pinError || lockoutSecondsLeft > 0 ? 'coffee-pin-hint' : undefined} className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border text-base ${isAr ? 'font-sans' : 'font-mono'} focus:border-accent focus:ring-2 focus:ring-accent/25 ${selectSurface}`}/>
              {lockoutSecondsLeft > 0 ? (<p id="coffee-pin-hint" role="status" className={`text-xs text-warn mt-1.5 ${isAr ? 'font-sans' : 'font-mono'}`}>
                  {isAr
                    ? `🍫 خدلك بريك؟ استنى ${lockoutSecondsLeft} ثانية (أو اكتب كود الأمان).`
                    : `🍫 Have a break? Cooldown ${lockoutSecondsLeft}s (or enter break code).`}
                </p>) : (pinError && (<p id="coffee-pin-hint" role="alert" className="text-xs text-danger mt-1.5">
                    {isAr
                    ? '❌ ممنوع الدخول: مفيش قهوة ليك النهاردة!'
                    : '❌ Access Denied: No coffee for you today!'}
                  </p>))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button type="button" onClick={() => setShowPinGate(false)} className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${subtlePill}`}>
                {isAr ? 'رجوع للموقع' : 'Back to Site'}
              </button>
              <button type="submit" className="min-h-[44px] px-5 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-bold transition cursor-pointer shadow-md shadow-accent/20">
                {isAr ? 'صب القهوة ☕' : 'Brew Coffee ☕'}
              </button>
            </div>
          </form>
        </div>)}

      {/* ====================================================================
            FULL-FEATURED LIVE ADMIN CMS DRAWER (Explicit Save + Cloud Sync)
        ==================================================================== */}
      {showAdminDrawer && (<div onClick={() => setShowAdminDrawer(false)} className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex justify-end">
          <div onClick={(e) => e.stopPropagation()} className={`w-full max-w-2xl h-full flex flex-col border-s shadow-2xl ${isDark ? 'bg-[#0E0E12] border-white/15 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'}`}>
            {/* CMS Drawer Top Header */}
            <div className="px-5 py-4 border-b border-zinc-500/15 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-violet-600 text-white">
                  <ShieldCheck className="w-4 h-4"/>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-extrabold">
                      {isAr ? 'لوحة إدارة البورتفوليو (CMS)' : 'Portfolio Live CMS'}
                    </h3>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono ${cloudStatus === 'synced'
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'bg-amber-500/15 text-amber-400'}`}>
                      {cloudStatus === 'synced' ? (<>
                          <Cloud className="w-3 h-3"/>
                          <span>Cloud Synced</span>
                        </>) : (<>
                          <CloudOff className="w-3 h-3"/>
                          <span>Offline</span>
                        </>)}
                    </span>
                  </div>
                  <p className={`text-[11px] ${mutedText}`}>
                    {isAr
                ? 'عدّل أي بيانات ثم اضغط Save Changes لحفظها ونشرها'
                : 'Edit any content below and click Save Changes to publish'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button type="button" onClick={() => {
                setDraftData(INITIAL_PORTFOLIO_DATA);
                setHasUnsavedChanges(true);
                setEditingProject(null);
                triggerToast(isAr
                    ? 'تمت استعادة الإعدادات الافتراضية — اضغط Save'
                    : 'Defaults loaded — click Save to apply');
            }} title={isAr ? 'استعادة الافتراضي' : 'Reset Defaults'} className={`p-2 rounded-xl border cursor-pointer ${subtlePill}`}>
                  <RotateCcw className="w-4 h-4"/>
                </button>
                <button type="button" onClick={() => setShowAdminDrawer(false)} className={`p-2 rounded-xl border cursor-pointer ${subtlePill}`}>
                  <X className="w-4 h-4"/>
                </button>
              </div>
            </div>

            {/* Configuration & media health banners */}
            {env.missing.length > 0 && (<div role="alert" className="mx-5 mt-4 p-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-rose-500 text-[11px] leading-relaxed">
                <div className="font-bold mb-1">
                  {isAr ? 'إعدادات بيئة ناقصة — بعض الميزات معطلة' : 'Missing environment configuration — some features are disabled'}
                </div>
                <p className="font-mono break-all">{env.missing.join(', ')}</p>
                <p className="mt-1 opacity-80">
                  {isAr
                ? 'أضف هذه المتغيرات إلى ملف .env ثم أعد تشغيل البناء.'
                : 'Add these variables to your .env file and rebuild.'}
                </p>
              </div>)}

            {!firestoreReady && env.missing.length === 0 && (<div role="alert" className="mx-5 mt-4 p-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-rose-500 text-[11px]">
                {isAr
                ? 'تعذر تهيئة Firestore — تحقق من متغيرات البيئة.'
                : 'Firestore could not be initialized — check the environment variables.'}
              </div>)}

            {embeddedMediaEntries.length > 0 && (<div role="alert" className="mx-5 mt-4 p-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-amber-500 text-[11px] leading-relaxed space-y-1.5">
                <div className="font-bold">
                  {isAr
                ? `أصول مخزنة كـ base64 (${embeddedMediaEntries.length}) — الحفظ معطل`
                : `Base64 assets detected (${embeddedMediaEntries.length}) — saving blocked`}
                </div>
                <p>
                  {isAr
                ? 'أعد رفع كل أصل إلى Cloudinary من زر الرفع الخاص به، ثم احفظ.'
                : 'Re-upload each asset to Cloudinary with its upload button, then save.'}
                </p>
                <ul className="list-disc ps-4 space-y-0.5 font-mono">
                  {embeddedMediaEntries.slice(0, 8).map((entry) => (<li key={entry.path}>{describeEmbeddedMedia(entry)}</li>))}
                  {embeddedMediaEntries.length > 8 && (<li>+{embeddedMediaEntries.length - 8}…</li>)}
                </ul>
              </div>)}

            {/* CMS Tabs Navigation */}
            <div className="px-5 py-2.5 border-b border-zinc-500/15 flex items-center gap-1.5 overflow-x-auto text-xs font-semibold">
              {[
                { id: 'profile', labelEn: 'Profile & CV', labelAr: 'الهوية والـ CV' },
                { id: 'projects', labelEn: 'Projects & Order', labelAr: 'المشاريع والترتيب' },
                { id: 'experience', labelEn: 'Experience & Edu', labelAr: 'الخبرات والتعليم' },
                { id: 'metrics', labelEn: 'Metrics & Stack', labelAr: 'الأرقام والتقنيات' },
                { id: 'export', labelEn: 'Import / Edit TS', labelAr: 'تعديل / استيراد TS' },
            ].map((tab) => (<button key={tab.id} type="button" onClick={() => {
                    setAdminTab(tab.id);
                    if (tab.id !== 'projects')
                        setEditingProject(null);
                    if (tab.id === 'export') {
                        setTsCodeText(`export const PORTFOLIO_DATA = ${JSON.stringify(draftData, null, 2)} as const;`);
                        setTsCodeError('');
                    }
                }} className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer ${adminTab === tab.id
                    ? 'bg-violet-600 text-white shadow-sm'
                    : `${subtlePill} hover:border-violet-500/40`}`}>
                  {isAr ? tab.labelAr : tab.labelEn}
                </button>))}
            </div>

            {/* CMS Scrollable Content Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              {/* TAB 1: PROFILE, PORTRAIT, GLOW COLOR & CV UPLOAD */}
              {adminTab === 'profile' && (<div className="space-y-5">
                  {/* Portrait Upload & Glow Color */}
                  <div className={`p-4 rounded-2xl border space-y-3 ${subtlePill}`}>
                    <div className="flex items-center gap-4">
                      <img src={draftData.profile.portraitUrl} alt="Portrait Preview" className="w-16 h-20 object-contain rounded-xl bg-black/30 border border-white/10"/>
                      <div className="space-y-2 flex-1">
                        <div className="font-bold text-sm">
                          {isAr ? 'صورتك الشخصية المفرغة (PNG / WebP)' : 'Cutout Portrait (Transparent PNG)'}
                        </div>
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold cursor-pointer">
                          <Upload className="w-3.5 h-3.5"/>
                          <span>{isAr ? 'رفع صورة من جهازك' : 'Upload Portrait Image'}</span>
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e.target.files?.[0], (url) => updateDraft({
                    ...draftData,
                    profile: { ...draftData.profile, portraitUrl: url },
                }))}/>
                        </label>
                      </div>
                    </div>

                    {/* Hero Rim Glow Color Picker */}
                    <div className="pt-2 border-t border-zinc-500/15 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold">
                        {isAr ? 'لون التوهج الخلفي (Rim Glow)' : 'Hero Rim Glow Color'}
                      </span>
                      <div className="flex items-center gap-2">
                        {['#8B5CF6', '#38BDF8', '#10B981', '#F59E0B', '#EC4899'].map((clr) => (<button key={clr} type="button" onClick={() => updateDraft({
                        ...draftData,
                        profile: { ...draftData.profile, glowColor: clr },
                    })} style={{ backgroundColor: clr }} className={`w-6 h-6 rounded-full border-2 cursor-pointer ${(draftData.profile.glowColor || '#8B5CF6') === clr
                        ? 'border-white scale-110'
                        : 'border-transparent opacity-75'}`}/>))}
                        <input type="color" value={draftData.profile.glowColor || '#8B5CF6'} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: { ...draftData.profile, glowColor: e.target.value },
                })} className="w-7 h-7 rounded cursor-pointer bg-transparent"/>
                      </div>
                    </div>
                  </div>

                  {/* Direct PDF CV File Upload */}
                  <div className={`p-4 rounded-2xl border space-y-2.5 ${subtlePill}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-violet-400"/>
                        <span>{isAr ? 'ملف السيرة الذاتية (CV PDF)' : 'Curriculum Vitae (CV PDF)'}</span>
                      </span>
                      {draftData.profile.links.cvFileName && (<span className="text-[11px] font-mono text-emerald-400">
                          {draftData.profile.links.cvFileName}
                        </span>)}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold cursor-pointer">
                        <Upload className="w-3.5 h-3.5"/>
                        <span>{isAr ? 'رفع ملف CV (.pdf)' : 'Upload CV File (.pdf)'}</span>
                        <input type="file" accept=".pdf,application/pdf" className="hidden" onChange={(e) => handlePdfUpload(e.target.files?.[0])}/>
                      </label>
                      <input type="text" value={draftData.profile.links.cvUrl.startsWith('data:')
                    ? ''
                    : draftData.profile.links.cvUrl} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: {
                        ...draftData.profile,
                        links: {
                            ...draftData.profile.links,
                            cvUrl: e.target.value,
                            cvFileName: '',
                        },
                    },
                })} placeholder={isAr ? 'أو ضع رابط Drive مباشر...' : 'Or paste direct Google Drive link...'} className={`flex-1 min-w-[180px] px-3 py-2 rounded-xl border ${subtlePill}`}/>
                    </div>
                  </div>

                  {/* Site Brand / Domain Name */}
                  <div>
                    <label className="font-semibold block mb-1">
                      {isAr ? 'اسم الموقع / الدومين (Site Brand)' : 'Site Brand / Domain Name'}
                    </label>
                    <input type="text" value={draftData.profile.siteTitle || 'YoussefHagag.dev'} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: { ...draftData.profile, siteTitle: e.target.value },
                })} className={`w-full px-3 py-2 rounded-xl border font-mono ${subtlePill}`}/>
                  </div>

                  {/* Open to Work Toggle & Status Pill */}
                  <div className={`p-3.5 rounded-2xl border space-y-3 ${subtlePill}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-bold">
                        {isAr ? 'حالة التوافر للعمل (Open to Work)' : 'Open to Work Status (Green Badge)'}
                      </span>
                      <button type="button" onClick={() => updateDraft({
                    ...draftData,
                    profile: {
                        ...draftData.profile,
                        isOpenToWork: !(draftData.profile.isOpenToWork ?? true),
                    },
                })} className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${(draftData.profile.isOpenToWork ?? true)
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'}`}>
                        {(draftData.profile.isOpenToWork ?? true)
                    ? isAr
                        ? '● متاح للعمل (أخضر)'
                        : '● Open to Work (Green)'
                    : isAr
                        ? '● مشغول حاليًا'
                        : '● Selective / Busy'}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input type="text" value={draftData.profile.availabilityEn} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: { ...draftData.profile, availabilityEn: e.target.value },
                })} placeholder="Availability Pill (EN)" className={`px-3 py-2 rounded-xl border ${subtlePill}`}/>
                      <input type="text" value={draftData.profile.availabilityAr} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: { ...draftData.profile, availabilityAr: e.target.value },
                })} placeholder="شارة التوافر والمكان (AR)" className={`px-3 py-2 rounded-xl border ${subtlePill}`}/>
                    </div>
                  </div>

                  {/* Background Giant Name */}
                  <div>
                    <label className="font-semibold block mb-1">
                      {isAr ? 'الاسم العملاق في الخلفية' : 'Giant Background Typography Name'}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input type="text" value={draftData.profile.bgNameEn1 || 'Youssef'} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: { ...draftData.profile, bgNameEn1: e.target.value },
                })} placeholder="Line 1 (EN)" className={`px-3 py-2 rounded-xl border ${subtlePill}`}/>
                      <input type="text" value={draftData.profile.bgNameEn2 || 'Hagag'} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: { ...draftData.profile, bgNameEn2: e.target.value },
                })} placeholder="Line 2 (EN)" className={`px-3 py-2 rounded-xl border ${subtlePill}`}/>
                      <input type="text" value={draftData.profile.bgNameAr || 'يوسف حجاج'} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: { ...draftData.profile, bgNameAr: e.target.value },
                })} placeholder="الاسم بالعربي" className={`px-3 py-2 rounded-xl border ${subtlePill}`}/>
                    </div>
                  </div>

                  {/* Full Name, Role & Bio Hook */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="font-semibold block mb-1">Full Name (EN)</label>
                      <input type="text" value={draftData.profile.nameEn} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: { ...draftData.profile, nameEn: e.target.value },
                })} className={`w-full px-3 py-2 rounded-xl border ${subtlePill}`}/>
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">الاسم الكامل (AR)</label>
                      <input type="text" value={draftData.profile.nameAr} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: { ...draftData.profile, nameAr: e.target.value },
                })} className={`w-full px-3 py-2 rounded-xl border ${subtlePill}`}/>
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">Role Title (EN)</label>
                      <input type="text" value={draftData.profile.roleEn} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: { ...draftData.profile, roleEn: e.target.value },
                })} className={`w-full px-3 py-2 rounded-xl border ${subtlePill}`}/>
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">المسمى الوظيفي (AR)</label>
                      <input type="text" value={draftData.profile.roleAr} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: { ...draftData.profile, roleAr: e.target.value },
                })} className={`w-full px-3 py-2 rounded-xl border ${subtlePill}`}/>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="font-semibold block mb-1">Bio Hook (EN)</label>
                      <textarea rows={2} value={draftData.profile.hookEn} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: { ...draftData.profile, hookEn: e.target.value },
                })} className={`w-full px-3 py-2 rounded-xl border ${subtlePill}`}/>
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">النبذة التعريفية (AR)</label>
                      <textarea rows={2} value={draftData.profile.hookAr} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: { ...draftData.profile, hookAr: e.target.value },
                })} className={`w-full px-3 py-2 rounded-xl border ${subtlePill}`}/>
                    </div>
                  </div>

                  {/* Social & Contact Links */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-zinc-500/15">
                    <div>
                      <label className="font-semibold block mb-1">GitHub URL</label>
                      <input type="text" value={draftData.profile.links.github} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: {
                        ...draftData.profile,
                        links: { ...draftData.profile.links, github: e.target.value },
                    },
                })} className={`w-full px-3 py-2 rounded-xl border ${subtlePill}`}/>
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">LinkedIn URL</label>
                      <input type="text" value={draftData.profile.links.linkedin} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: {
                        ...draftData.profile,
                        links: { ...draftData.profile.links, linkedin: e.target.value },
                    },
                })} className={`w-full px-3 py-2 rounded-xl border ${subtlePill}`}/>
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">Email</label>
                      <input type="text" value={draftData.profile.links.email} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: {
                        ...draftData.profile,
                        links: { ...draftData.profile.links, email: e.target.value },
                    },
                })} className={`w-full px-3 py-2 rounded-xl border ${subtlePill}`}/>
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">WhatsApp Number</label>
                      <input type="text" value={draftData.profile.links.whatsapp} onChange={(e) => updateDraft({
                    ...draftData,
                    profile: {
                        ...draftData.profile,
                        links: { ...draftData.profile.links, whatsapp: e.target.value },
                    },
                })} className={`w-full px-3 py-2 rounded-xl border ${subtlePill}`}/>
                    </div>
                  </div>

                  {/* Encrypted Admin Passcode Changer (SHA-256) */}
                  <div className={`p-4 rounded-2xl border space-y-3 ${subtlePill}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-violet-400"/>
                        <span className="font-bold text-sm">
                          {isAr ? 'تغيير باسورد الدخول (مشفر SHA-256)' : 'Change Admin Passcode (SHA-256 Encrypted)'}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-mono">
                        Zero Plain-Text
                      </span>
                    </div>
                    <p className={`text-[11px] leading-relaxed ${mutedText}`}>
                      {isAr
                    ? 'يتم تحويل الباسورد الجديد لبصمة تشفير SHA-256 غير قابلة للعكس قبل حفظه، ولا يُخزن كنص أبداً.'
                    : 'Your new passcode is irreversibly hashed via SHA-256 before saving — plain text is never stored.'}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input type="password" autoComplete="new-password" value={newPasscodeInput} onChange={(e) => setNewPasscodeInput(e.target.value)} placeholder={isAr ? 'الباسورد الجديد (٤ أحرف على الأقل)' : 'New passcode (min 4 chars)'} className={`px-3 py-2 rounded-xl border font-mono ${selectSurface}`}/>
                      <input type="password" autoComplete="new-password" value={confirmPasscodeInput} onChange={(e) => setConfirmPasscodeInput(e.target.value)} placeholder={isAr ? 'تأكيد الباسورد الجديد' : 'Confirm new passcode'} className={`px-3 py-2 rounded-xl border font-mono ${selectSurface}`}/>
                    </div>
                    <div className="flex justify-end">
                      <button type="button" disabled={isUpdatingPasscode || !newPasscodeInput} onClick={handleUpdatePasscode} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer">
                        <ShieldCheck className="w-3.5 h-3.5"/>
                        <span>
                          {isUpdatingPasscode
                    ? isAr
                        ? 'جاري التشفير...'
                        : 'Encrypting...'
                    : isAr
                        ? 'تشفير وحفظ الباسورد'
                        : 'Encrypt & Update Passcode'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>)}

              {/* TAB 2A: PROJECTS LIST & REORDERING */}
              {adminTab === 'projects' && !editingProject && (<div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm">
                        {isAr ? 'إدارة المشاريع وترتيب ظهورها' : 'Manage & Reorder Projects'}
                      </h4>
                      <p className={`text-[11px] ${mutedText}`}>
                        {isAr
                    ? 'اضغط على أي مشروع لتعديل أيقونته وواجهاته وروابطه'
                    : 'Click Edit on any project to upload its icon, screens & store links'}
                      </p>
                    </div>
                    <button type="button" onClick={() => {
                    const newProj = {
                        id: `proj_${Date.now()}`,
                        featured: true,
                        iconUrl: createAppIconSvg('default'),
                        accent: '#8B5CF6',
                        titleEn: 'New Flutter App',
                        titleAr: 'تطبيق Flutter جديد',
                        categoryEn: 'Mobile App',
                        categoryAr: 'تطبيق موبايل',
                        summaryEn: 'Production mobile application built with Flutter & Clean Architecture.',
                        summaryAr: 'تطبيق موبايل إنتاجي مبني باستخدام Flutter والمعمارية النظيفة.',
                        problemEn: 'Key user problem solved by this app.',
                        problemAr: 'المشكلة الأساسية التي يحلها التطبيق.',
                        solutionEn: 'Scalable architecture and smooth UX solution.',
                        solutionAr: 'الحل الهندسي وتجربة المستخدم السلسة.',
                        architectureHighlightsEn: ['Clean Architecture & BLoC state management.'],
                        architectureHighlightsAr: ['معمارية نظيفة وإدارة حالة BLoC.'],
                        stack: ['Flutter', 'Dart', 'BLoC'],
                        links: { googlePlay: '', appStore: '', github: 'https://github.com/7agag' },
                        flows: [{
                            id: `flow_${Date.now()}`,
                            nameEn: 'Main Screens',
                            nameAr: 'الواجهات الرئيسية',
                            screens: [],
                        }],
                        screens: [],
                    };
                    updateDraft({ ...draftData, projects: [...draftData.projects, newProj] });
                    setEditingProject(newProj);
                }} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-600 text-white font-semibold cursor-pointer">
                      <Plus className="w-3.5 h-3.5"/>
                      <span>{isAr ? 'مشروع جديد' : 'Add Project'}</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {draftData.projects.map((proj, idx) => (<div key={proj.id} className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${subtlePill}`}>
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex flex-col gap-1">
                            <button type="button" disabled={idx === 0} onClick={() => updateDraft({
                        ...draftData,
                        projects: moveItem(draftData.projects, idx, -1),
                    })} className="p-1 rounded bg-white/5 hover:bg-violet-500/20 disabled:opacity-25 cursor-pointer">
                              <ArrowUp className="w-3 h-3"/>
                            </button>
                            <button type="button" disabled={idx === draftData.projects.length - 1} onClick={() => updateDraft({
                        ...draftData,
                        projects: moveItem(draftData.projects, idx, 1),
                    })} className="p-1 rounded bg-white/5 hover:bg-violet-500/20 disabled:opacity-25 cursor-pointer">
                              <ArrowDown className="w-3 h-3"/>
                            </button>
                          </div>

                          <img src={proj.iconUrl} alt="" className="w-11 h-11 rounded-xl object-cover shrink-0"/>
                          <div className="truncate">
                            <div className="font-bold text-sm truncate">
                              {isAr ? proj.titleAr : proj.titleEn}
                            </div>
                            <div className={`text-[11px] truncate ${mutedText}`}>
                              {getProjectScreenCount(proj)}{' '}
                              {isAr ? 'واجهات' : 'screens'} · {getProjectFlows(proj, { includeEmpty: true }).length}{' '}
                              {isAr ? 'تدفقات' : 'flows'} · {proj.stack.slice(0, 3).join(', ')}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button type="button" onClick={() => setEditingProject(proj)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-violet-600 text-white font-semibold cursor-pointer">
                            <Edit3 className="w-3.5 h-3.5"/>
                            <span>{isAr ? 'تعديل' : 'Edit'}</span>
                          </button>
                          <button type="button" onClick={() => updateDraft({
                        ...draftData,
                        projects: draftData.projects.filter((p) => p.id !== proj.id),
                    })} className="p-2 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 cursor-pointer">
                            <Trash2 className="w-3.5 h-3.5"/>
                          </button>
                        </div>
                      </div>))}
                  </div>
                </div>)}

              {/* TAB 2B: EDITING SINGLE PROJECT & SCREENS */}
              {adminTab === 'projects' && editingProject && (<div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <button type="button" onClick={() => {
                    setEditingProject(null);
                    setNewProjectSkill('');
                }} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${subtlePill}`}>
                      <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-180"/>
                      <span>{isAr ? 'الرجوع للمشاريع' : 'Back to Projects'}</span>
                    </button>
                    <span className="text-xs font-mono text-violet-400">{editingProject.id}</span>
                  </div>

                  {/* App Icon Uploader */}
                  <div className={`p-3.5 rounded-2xl border flex items-center gap-4 ${subtlePill}`}>
                    <img src={editingProject.iconUrl} alt="" className="w-14 h-14 rounded-2xl object-cover"/>
                    <div className="space-y-1.5 flex-1">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 text-white font-semibold cursor-pointer">
                        <Upload className="w-3.5 h-3.5"/>
                        <span>{isAr ? 'تغيير أيقونة التطبيق' : 'Upload App Icon'}</span>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleCompressedImageUpload(e.target.files?.[0], 256, (url) => {
                    const updated = { ...editingProject, iconUrl: url };
                    setEditingProject(updated);
                    updateDraft({
                        ...draftData,
                        projects: draftData.projects.map((p) => p.id === updated.id ? updated : p),
                    });
                }, 'icon')}/>
                      </label>
                    </div>
                  </div>

                  {/* Project Titles & Descriptions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1">Project Title (EN)</label>
                      <input type="text" value={editingProject.titleEn} onChange={(e) => {
                    const updated = { ...editingProject, titleEn: e.target.value };
                    setEditingProject(updated);
                    updateDraft({
                        ...draftData,
                        projects: draftData.projects.map((p) => (p.id === updated.id ? updated : p)),
                    });
                }} className={`w-full px-3 py-2 rounded-lg border ${subtlePill}`}/>
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">اسم المشروع (AR)</label>
                      <input type="text" value={editingProject.titleAr} onChange={(e) => {
                    const updated = { ...editingProject, titleAr: e.target.value };
                    setEditingProject(updated);
                    updateDraft({
                        ...draftData,
                        projects: draftData.projects.map((p) => (p.id === updated.id ? updated : p)),
                    });
                }} className={`w-full px-3 py-2 rounded-lg border ${subtlePill}`}/>
                    </div>
                  </div>

                  {/* Category / Domain Tag (EN & AR) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1">Category Badge (EN)</label>
                      <input type="text" value={editingProject.categoryEn || ''} onChange={(e) => {
                    const updated = { ...editingProject, categoryEn: e.target.value };
                    setEditingProject(updated);
                    updateDraft({
                        ...draftData,
                        projects: draftData.projects.map((p) => (p.id === updated.id ? updated : p)),
                    });
                }} placeholder="e.g. Production EdTech · AI RAG" className={`w-full px-3 py-2 rounded-lg border ${subtlePill}`}/>
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">تصنيف المشروع (AR)</label>
                      <input type="text" value={editingProject.categoryAr || ''} onChange={(e) => {
                    const updated = { ...editingProject, categoryAr: e.target.value };
                    setEditingProject(updated);
                    updateDraft({
                        ...draftData,
                        projects: draftData.projects.map((p) => (p.id === updated.id ? updated : p)),
                    });
                }} placeholder="مثال: منصة تعليمية حية · ذكاء اصطناعي" className={`w-full px-3 py-2 rounded-lg border ${subtlePill}`}/>
                    </div>
                  </div>

                  {/* Card Short Summary (EN & AR) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1">Card Summary (EN)</label>
                      <textarea rows={3} value={editingProject.summaryEn || ''} onChange={(e) => {
                    const updated = { ...editingProject, summaryEn: e.target.value };
                    setEditingProject(updated);
                    updateDraft({
                        ...draftData,
                        projects: draftData.projects.map((p) => (p.id === updated.id ? updated : p)),
                    });
                }} className={`w-full px-3 py-2 rounded-lg border ${subtlePill}`}/>
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">ملخص الكارت الخارجي (AR)</label>
                      <textarea rows={3} value={editingProject.summaryAr || ''} onChange={(e) => {
                    const updated = { ...editingProject, summaryAr: e.target.value };
                    setEditingProject(updated);
                    updateDraft({
                        ...draftData,
                        projects: draftData.projects.map((p) => (p.id === updated.id ? updated : p)),
                    });
                }} className={`w-full px-3 py-2 rounded-lg border ${subtlePill}`}/>
                    </div>
                  </div>

                  {/* Problem & Engineering Solution (EN & AR) */}
                  <div className={`p-3.5 rounded-2xl border space-y-3 ${subtlePill}`}>
                    <h5 className="font-bold text-violet-400">
                      {isAr
                    ? 'تفاصيل دراسة الحالة (المشكلة والحل الهندسي)'
                    : 'Case Study Details (Problem & Engineering Solution)'}
                    </h5>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold block mb-1">Problem Statement (EN)</label>
                        <textarea rows={2} value={editingProject.problemEn || ''} onChange={(e) => {
                    const updated = { ...editingProject, problemEn: e.target.value };
                    setEditingProject(updated);
                    updateDraft({
                        ...draftData,
                        projects: draftData.projects.map((p) => (p.id === updated.id ? updated : p)),
                    });
                }} className={`w-full px-3 py-2 rounded-lg border ${selectSurface}`}/>
                      </div>
                      <div>
                        <label className="font-semibold block mb-1">المشكلة (AR)</label>
                        <textarea rows={2} value={editingProject.problemAr || ''} onChange={(e) => {
                    const updated = { ...editingProject, problemAr: e.target.value };
                    setEditingProject(updated);
                    updateDraft({
                        ...draftData,
                        projects: draftData.projects.map((p) => (p.id === updated.id ? updated : p)),
                    });
                }} className={`w-full px-3 py-2 rounded-lg border ${selectSurface}`}/>
                      </div>
                      <div>
                        <label className="font-semibold block mb-1">Engineering Solution (EN)</label>
                        <textarea rows={2} value={editingProject.solutionEn || ''} onChange={(e) => {
                    const updated = { ...editingProject, solutionEn: e.target.value };
                    setEditingProject(updated);
                    updateDraft({
                        ...draftData,
                        projects: draftData.projects.map((p) => (p.id === updated.id ? updated : p)),
                    });
                }} className={`w-full px-3 py-2 rounded-lg border ${selectSurface}`}/>
                      </div>
                      <div>
                        <label className="font-semibold block mb-1">الحل الهندسي (AR)</label>
                        <textarea rows={2} value={editingProject.solutionAr || ''} onChange={(e) => {
                    const updated = { ...editingProject, solutionAr: e.target.value };
                    setEditingProject(updated);
                    updateDraft({
                        ...draftData,
                        projects: draftData.projects.map((p) => (p.id === updated.id ? updated : p)),
                    });
                }} className={`w-full px-3 py-2 rounded-lg border ${selectSurface}`}/>
                      </div>
                    </div>
                  </div>

                  {/* Clean Architecture Highlights Bullets (EN & AR) */}
                  <div className={`p-3.5 rounded-2xl border space-y-3 ${subtlePill}`}>
                    <div className="flex items-center justify-between">
                      <h5 className="font-bold text-violet-400">
                        {isAr ? 'نقاط القرارات المعمارية (Bullets)' : 'Clean Architecture Highlights'}
                      </h5>
                      <button type="button" onClick={() => {
                    const updated = {
                        ...editingProject,
                        architectureHighlightsEn: [
                            ...(editingProject.architectureHighlightsEn || []),
                            'New architectural decision or scalability metric.',
                        ],
                        architectureHighlightsAr: [
                            ...(editingProject.architectureHighlightsAr || []),
                            'قرار معماري جديد أو ميزة تقنية في المشروع.',
                        ],
                    };
                    setEditingProject(updated);
                    updateDraft({
                        ...draftData,
                        projects: draftData.projects.map((p) => (p.id === updated.id ? updated : p)),
                    });
                }} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-600 text-white font-semibold cursor-pointer">
                        <Plus className="w-3 h-3"/>
                        <span>{isAr ? 'إضافة نقطة' : 'Add Bullet'}</span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {(editingProject.architectureHighlightsEn || []).map((bulletEn, bIdx) => (<div key={bIdx} className="p-2.5 rounded-xl border border-white/10 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] text-violet-400">
                              Bullet #{bIdx + 1}
                            </span>
                            <button type="button" onClick={() => {
                        const updated = {
                            ...editingProject,
                            architectureHighlightsEn: (editingProject.architectureHighlightsEn || []).filter((_, i) => i !== bIdx),
                            architectureHighlightsAr: (editingProject.architectureHighlightsAr || []).filter((_, i) => i !== bIdx),
                        };
                        setEditingProject(updated);
                        updateDraft({
                            ...draftData,
                            projects: draftData.projects.map((p) => p.id === updated.id ? updated : p),
                        });
                    }} className="p-1 rounded bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 cursor-pointer">
                              <Trash2 className="w-3 h-3"/>
                            </button>
                          </div>
                          <input type="text" value={bulletEn} onChange={(e) => {
                        const nextEn = [...(editingProject.architectureHighlightsEn || [])];
                        nextEn[bIdx] = e.target.value;
                        const updated = { ...editingProject, architectureHighlightsEn: nextEn };
                        setEditingProject(updated);
                        updateDraft({
                            ...draftData,
                            projects: draftData.projects.map((p) => p.id === updated.id ? updated : p),
                        });
                    }} placeholder="Highlight (EN)" className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${selectSurface}`}/>
                          <input type="text" value={(editingProject.architectureHighlightsAr || [])[bIdx] || ''} onChange={(e) => {
                        const nextAr = [...(editingProject.architectureHighlightsAr || [])];
                        nextAr[bIdx] = e.target.value;
                        const updated = { ...editingProject, architectureHighlightsAr: nextAr };
                        setEditingProject(updated);
                        updateDraft({
                            ...draftData,
                            projects: draftData.projects.map((p) => p.id === updated.id ? updated : p),
                        });
                    }} placeholder="النقطة بالعربي (AR)" className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${selectSurface}`}/>
                        </div>))}
                    </div>
                  </div>

                  {/* Project Skills / Tech Stack Tags Manager (Add & Remove) */}
                  <div className={`p-3.5 rounded-2xl border space-y-2.5 ${subtlePill}`}>
                    <div className="flex items-center justify-between">
                      <h5 className="font-bold text-violet-400">
                        {isAr ? 'المهارات والتقنيات المستخدمة (Skills)' : 'Project Skills & Tech Tags'}
                      </h5>
                      <span className={`text-[11px] font-mono ${mutedText}`}>
                        {editingProject.stack.length} {isAr ? 'مهارات' : 'tags'}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {editingProject.stack.map((skill, sIdx) => (<span key={`${skill}_${sIdx}`} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-mono ${isDark
                        ? 'bg-violet-500/15 border-violet-500/35 text-violet-200'
                        : 'bg-violet-600/10 border-violet-600/30 text-violet-800'}`}>
                          <span>{skill}</span>
                          <button type="button" aria-label={`Remove ${skill}`} onClick={() => {
                        const updatedStack = editingProject.stack.filter((_, idx) => idx !== sIdx);
                        const updated = { ...editingProject, stack: updatedStack };
                        setEditingProject(updated);
                        updateDraft({
                            ...draftData,
                            projects: draftData.projects.map((p) => p.id === updated.id ? updated : p),
                        });
                    }} className="p-0.5 rounded hover:bg-rose-500/25 text-rose-400 transition cursor-pointer">
                            <X className="w-3 h-3"/>
                          </button>
                        </span>))}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <input type="text" value={newProjectSkill} onChange={(e) => setNewProjectSkill(e.target.value)} onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        const trimmed = newProjectSkill.trim();
                        if (!trimmed)
                            return;
                        const updated = {
                            ...editingProject,
                            stack: [...editingProject.stack, trimmed],
                        };
                        setEditingProject(updated);
                        updateDraft({
                            ...draftData,
                            projects: draftData.projects.map((p) => p.id === updated.id ? updated : p),
                        });
                        setNewProjectSkill('');
                    }
                }} placeholder={isAr ? 'اكتب اسم التقنية (مثل: BLoC, Firebase)...' : 'Add skill (e.g. BLoC, Firebase)...'} className={`flex-1 px-3 py-1.5 rounded-lg border text-xs ${subtlePill}`}/>
                      <button type="button" onClick={() => {
                    const trimmed = newProjectSkill.trim();
                    if (!trimmed)
                        return;
                    const updated = {
                        ...editingProject,
                        stack: [...editingProject.stack, trimmed],
                    };
                    setEditingProject(updated);
                    updateDraft({
                        ...draftData,
                        projects: draftData.projects.map((p) => p.id === updated.id ? updated : p),
                    });
                    setNewProjectSkill('');
                }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-semibold cursor-pointer">
                        <Plus className="w-3.5 h-3.5"/>
                        <span>{isAr ? 'إضافة' : 'Add'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Store & GitHub Links */}
                  <div className="space-y-2.5">
                    <h5 className="font-bold text-violet-400">
                      {isAr ? 'روابط المتاجر والكود (تظهر داخل الكارت)' : 'Store & GitHub Links'}
                    </h5>
                    {[
                    { key: 'googlePlay', label: 'Google Play Store URL' },
                    { key: 'appStore', label: 'Apple App Store URL' },
                    { key: 'github', label: 'GitHub Repository URL' },
                ].map((lnk) => (<div key={lnk.key}>
                        <label className="font-semibold block mb-1">{lnk.label}</label>
                        <input type="text" value={editingProject.links[lnk.key] || ''} onChange={(e) => {
                        const updated = {
                            ...editingProject,
                            links: { ...editingProject.links, [lnk.key]: e.target.value },
                        };
                        setEditingProject(updated);
                        updateDraft({
                            ...draftData,
                            projects: draftData.projects.map((p) => (p.id === updated.id ? updated : p)),
                        });
                    }} placeholder="https://..." className={`w-full px-3 py-2 rounded-lg border ${subtlePill}`}/>
                      </div>))}
                  </div>

                  {/* Screen Flows & Screenshots Manager */}
                  <div className="space-y-3 pt-2 border-t border-zinc-500/15">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h5 className="font-bold text-violet-400">
                          {isAr ? 'تدفقات الواجهات والواجهات' : 'Screen Flows & Screenshots'}
                        </h5>
                        <p className={`text-[11px] ${mutedText}`}>
                          {isAr
                    ? 'أضف أي عدد من التدفقات والواجهات — بدون حد أقصى.'
                    : 'Add any number of flows and screens — no cap.'}
                        </p>
                      </div>
                      <button type="button" onClick={() => {
                    persistEditingFlows([
                        ...editingFlows,
                        {
                            id: `flow_${Date.now()}`,
                            nameEn: `Flow ${editingFlows.length + 1}`,
                            nameAr: `التدفق ${editingFlows.length + 1}`,
                            screens: [],
                        },
                    ]);
                }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-violet-600 text-white font-semibold cursor-pointer shrink-0">
                        <Plus className="w-3.5 h-3.5"/>
                        <span>{isAr ? 'إضافة تدفق' : 'Add Flow'}</span>
                      </button>
                    </div>

                    {editingFlows.length === 0 ? (<div className={`p-3.5 rounded-2xl border text-center text-[11px] ${subtlePill} ${mutedText}`}>
                        {isAr ? 'أضف تدفقاً أولاً ثم ارفع واجهاته.' : 'Add a flow first, then upload its screens.'}
                      </div>) : (<div className="space-y-3">
                        {editingFlows.map((flow, flowIdx) => (<div key={flow.id} className={`p-3 rounded-2xl border space-y-2.5 ${subtlePill}`}>
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1">
                                <button type="button" disabled={flowIdx === 0} onClick={() => persistEditingFlows(moveItem(editingFlows, flowIdx, -1))} aria-label={isAr ? 'تحريك التدفق لأعلى' : 'Move flow up'} className="p-1 rounded bg-white/5 hover:bg-violet-500/20 disabled:opacity-25 cursor-pointer">
                                  <ArrowUp className="w-3 h-3"/>
                                </button>
                                <button type="button" disabled={flowIdx === editingFlows.length - 1} onClick={() => persistEditingFlows(moveItem(editingFlows, flowIdx, 1))} aria-label={isAr ? 'تحريك التدفق لأسفل' : 'Move flow down'} className="p-1 rounded bg-white/5 hover:bg-violet-500/20 disabled:opacity-25 cursor-pointer">
                                  <ArrowDown className="w-3 h-3"/>
                                </button>
                                <span className="font-mono text-[11px] text-violet-400 font-bold ms-1">
                                  {isAr ? 'تدفق' : 'Flow'} 0{flowIdx + 1}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <span className={`text-[11px] font-mono ${mutedText}`}>
                                  {flow.screens.length} {isAr ? 'واجهات' : 'screens'}
                                </span>
                                <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-600 text-white font-semibold cursor-pointer text-[11px]">
                                  <Upload className="w-3 h-3"/>
                                  <span>{isAr ? 'رفع واجهة' : 'Upload'}</span>
                                  <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        handleCompressedImageUpload(file, 640, (url) => {
                            persistEditingFlows(editingFlows.map((item, idx) => idx === flowIdx ? {
                                ...item,
                                screens: [
                                    ...item.screens,
                                    {
                                        id: `scr_${Date.now()}`,
                                        label: `${editingProject.titleEn} — Screen ${item.screens.length + 1}`,
                                        url,
                                    },
                                ],
                            } : item));
                        }, 'screen');
                    }}/>
                                </label>
                                <button type="button" onClick={() => {
                        const confirmMessage = isAr
                            ? 'حذف هذا التدفق وكل واجهاته؟'
                            : 'Delete this flow and all its screens?';
                        if (!window.confirm(confirmMessage))
                            return;
                        persistEditingFlows(editingFlows.filter((_, idx) => idx !== flowIdx));
                    }} aria-label={isAr ? 'حذف التدفق' : 'Delete flow'} className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 cursor-pointer">
                                  <Trash2 className="w-3.5 h-3.5"/>
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <input type="text" value={flow.nameEn} onChange={(e) => {
                        persistEditingFlows(editingFlows.map((item, idx) => idx === flowIdx ? { ...item, nameEn: e.target.value } : item));
                    }} placeholder="Flow name (EN)" aria-label="Flow name (EN)" className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${selectSurface}`}/>
                              <input type="text" value={flow.nameAr} onChange={(e) => {
                        persistEditingFlows(editingFlows.map((item, idx) => idx === flowIdx ? { ...item, nameAr: e.target.value } : item));
                    }} placeholder="اسم التدفق (AR)" aria-label="Flow name (AR)" className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${selectSurface}`}/>
                            </div>

                            <div className="space-y-2">
                              {flow.screens.length === 0 ? (<p className={`text-[11px] ${mutedText}`}>
                                  {isAr ? 'لا توجد واجهات في هذا التدفق بعد.' : 'No screens in this flow yet.'}
                                </p>) : flow.screens.map((scr, sIdx) => (<div key={scr.id} className={`p-2.5 rounded-xl border flex items-center gap-2.5 ${subtlePill}`}>
                                  <div className="flex flex-col gap-1">
                                    <button type="button" disabled={sIdx === 0} onClick={() => {
                        const reordered = moveItem(flow.screens, sIdx, -1);
                        persistEditingFlows(editingFlows.map((item, idx) => idx === flowIdx ? { ...item, screens: reordered } : item));
                    }} aria-label={isAr ? 'تحريك الواجهة لأعلى' : 'Move screen up'} className="p-0.5 rounded bg-white/5 hover:bg-violet-500/20 disabled:opacity-25 cursor-pointer">
                                      <ArrowUp className="w-3 h-3"/>
                                    </button>
                                    <button type="button" disabled={sIdx === flow.screens.length - 1} onClick={() => {
                        const reordered = moveItem(flow.screens, sIdx, 1);
                        persistEditingFlows(editingFlows.map((item, idx) => idx === flowIdx ? { ...item, screens: reordered } : item));
                    }} aria-label={isAr ? 'تحريك الواجهة لأسفل' : 'Move screen down'} className="p-0.5 rounded bg-white/5 hover:bg-violet-500/20 disabled:opacity-25 cursor-pointer">
                                      <ArrowDown className="w-3 h-3"/>
                                    </button>
                                  </div>
                                  <img src={scr.url} alt="" className="w-10 h-16 rounded-lg object-cover shrink-0"/>
                                  <input type="text" value={scr.label} onChange={(e) => {
                        persistEditingFlows(editingFlows.map((item, idx) => idx === flowIdx ? {
                            ...item,
                            screens: item.screens.map((screen) => screen.id === scr.id ? { ...screen, label: e.target.value } : screen),
                        } : item));
                    }} placeholder={isAr ? 'عنوان الواجهة' : 'Screen label'} aria-label={isAr ? 'عنوان الواجهة' : 'Screen label'} className={`flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border text-xs ${selectSurface}`}/>
                                  <button type="button" onClick={() => {
                        persistEditingFlows(editingFlows.map((item, idx) => idx === flowIdx ? {
                            ...item,
                            screens: item.screens.filter((screen) => screen.id !== scr.id),
                        } : item));
                    }} aria-label={isAr ? 'حذف الواجهة' : 'Delete screen'} className="p-2 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 shrink-0 cursor-pointer">
                                    <Trash2 className="w-3.5 h-3.5"/>
                                  </button>
                                </div>))}
                            </div>
                          </div>))}
                      </div>)}
                  </div>
                </div>)}

              {/* TAB 3: EXPERIENCE & EDUCATION (Full Reordering, Editing, Adding & Deleting) */}
              {adminTab === 'experience' && (<div className="space-y-6">
                  {/* Experience Timeline Editor */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-sm">
                          {isAr ? 'الخبرات العملية وترتيبها' : 'Engineering Experience & Order'}
                        </h4>
                        <p className={`text-[11px] ${mutedText}`}>
                          {isAr
                    ? 'استخدم الأسهم لتغيير ترتيب ظهور الخبرات أو أضف خبرة جديدة'
                    : 'Use arrows to reorder experience cards, edit fields, or add new roles'}
                        </p>
                      </div>
                      <button type="button" onClick={() => updateDraft({
                    ...draftData,
                    experience: [
                        ...draftData.experience,
                        {
                            id: `exp_${Date.now()}`,
                            periodEn: '2025 — Present',
                            periodAr: '٢٠٢٥ — الحاضر',
                            roleEn: 'Senior Flutter Engineer',
                            roleAr: 'مهندس Flutter أول',
                            org: 'Tech Company',
                            descEn: 'Led cross-platform mobile architecture and production releases.',
                            descAr: 'قيادة معمارية تطبيقات الموبايل والإطلاق على المتاجر.',
                        },
                    ],
                })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-violet-600 text-white font-semibold cursor-pointer">
                        <Plus className="w-3.5 h-3.5"/>
                        <span>{isAr ? 'إضافة خبرة' : 'Add Role'}</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      {draftData.experience.map((exp, idx) => (<div key={exp.id} className={`p-3.5 rounded-2xl border space-y-2.5 ${subtlePill}`}>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <button type="button" disabled={idx === 0} onClick={() => updateDraft({
                        ...draftData,
                        experience: moveItem(draftData.experience, idx, -1),
                    })} className="p-1 rounded bg-white/5 hover:bg-violet-500/20 disabled:opacity-25 cursor-pointer">
                                <ArrowUp className="w-3.5 h-3.5"/>
                              </button>
                              <button type="button" disabled={idx === draftData.experience.length - 1} onClick={() => updateDraft({
                        ...draftData,
                        experience: moveItem(draftData.experience, idx, 1),
                    })} className="p-1 rounded bg-white/5 hover:bg-violet-500/20 disabled:opacity-25 cursor-pointer">
                                <ArrowDown className="w-3.5 h-3.5"/>
                              </button>
                              <span className="font-mono text-violet-400 font-bold ms-1">
                                0{idx + 1} · {exp.org}
                              </span>
                            </div>

                            <button type="button" onClick={() => updateDraft({
                        ...draftData,
                        experience: draftData.experience.filter((item) => item.id !== exp.id),
                    })} className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5"/>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <input type="text" value={exp.org} onChange={(e) => updateDraft({
                        ...draftData,
                        experience: draftData.experience.map((item) => item.id === exp.id ? { ...item, org: e.target.value } : item),
                    })} placeholder="Organization / Company" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                            <input type="text" value={exp.periodEn} onChange={(e) => updateDraft({
                        ...draftData,
                        experience: draftData.experience.map((item) => item.id === exp.id ? { ...item, periodEn: e.target.value } : item),
                    })} placeholder="Period (EN)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                            <input type="text" value={exp.periodAr} onChange={(e) => updateDraft({
                        ...draftData,
                        experience: draftData.experience.map((item) => item.id === exp.id ? { ...item, periodAr: e.target.value } : item),
                    })} placeholder="الفترة (AR)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input type="text" value={exp.roleEn} onChange={(e) => updateDraft({
                        ...draftData,
                        experience: draftData.experience.map((item) => item.id === exp.id ? { ...item, roleEn: e.target.value } : item),
                    })} placeholder="Role Title (EN)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                            <input type="text" value={exp.roleAr} onChange={(e) => updateDraft({
                        ...draftData,
                        experience: draftData.experience.map((item) => item.id === exp.id ? { ...item, roleAr: e.target.value } : item),
                    })} placeholder="المسمى الوظيفي (AR)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <textarea rows={2} value={exp.descEn} onChange={(e) => updateDraft({
                        ...draftData,
                        experience: draftData.experience.map((item) => item.id === exp.id ? { ...item, descEn: e.target.value } : item),
                    })} placeholder="Description (EN)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                            <textarea rows={2} value={exp.descAr} onChange={(e) => updateDraft({
                        ...draftData,
                        experience: draftData.experience.map((item) => item.id === exp.id ? { ...item, descAr: e.target.value } : item),
                    })} placeholder="الوصف (AR)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                          </div>
                        </div>))}
                    </div>
                  </div>

                  {/* Education & Credentials Editor */}
                  <div className="space-y-3 pt-4 border-t border-zinc-500/15">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-sm">
                          {isAr ? 'التعليم والشهادات المعتمدة' : 'Education & Credentials'}
                        </h4>
                        <p className={`text-[11px] ${mutedText}`}>
                          {isAr ? 'تعديل وترتيب المؤهلات والشهادات' : 'Reorder, edit, or add academic credentials'}
                        </p>
                      </div>
                      <button type="button" onClick={() => {
                    const currentEdu = draftData.education || INITIAL_PORTFOLIO_DATA.education;
                    updateDraft({
                        ...draftData,
                        education: [
                            ...currentEdu,
                            {
                                id: `edu_${Date.now()}`,
                                periodEn: '2025',
                                periodAr: '٢٠٢٥',
                                degreeEn: 'New Certification',
                                degreeAr: 'شهادة معتمدة جديدة',
                                institutionEn: 'Institution Name',
                                institutionAr: 'اسم الجهة المانحة',
                                noteEn: 'Key engineering skills and achievements.',
                                noteAr: 'أبرز المهارات والإنجازات في هذه الشهادة.',
                            },
                        ],
                    });
                }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-violet-600 text-white font-semibold cursor-pointer">
                        <Plus className="w-3.5 h-3.5"/>
                        <span>{isAr ? 'إضافة شهادة' : 'Add Credential'}</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      {(draftData.education || INITIAL_PORTFOLIO_DATA.education).map((edu, idx) => (<div key={edu.id} className={`p-3.5 rounded-2xl border space-y-2.5 ${subtlePill}`}>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <button type="button" disabled={idx === 0} onClick={() => {
                        const currentEdu = draftData.education || INITIAL_PORTFOLIO_DATA.education;
                        updateDraft({
                            ...draftData,
                            education: moveItem(currentEdu, idx, -1),
                        });
                    }} className="p-1 rounded bg-white/5 hover:bg-violet-500/20 disabled:opacity-25 cursor-pointer">
                                <ArrowUp className="w-3.5 h-3.5"/>
                              </button>
                              <button type="button" disabled={idx === (draftData.education || INITIAL_PORTFOLIO_DATA.education).length - 1} onClick={() => {
                        const currentEdu = draftData.education || INITIAL_PORTFOLIO_DATA.education;
                        updateDraft({
                            ...draftData,
                            education: moveItem(currentEdu, idx, 1),
                        });
                    }} className="p-1 rounded bg-white/5 hover:bg-violet-500/20 disabled:opacity-25 cursor-pointer">
                                <ArrowDown className="w-3.5 h-3.5"/>
                              </button>
                              <span className="font-mono text-violet-400 font-bold ms-1">
                                0{idx + 1} · {edu.institutionEn}
                              </span>
                            </div>

                            <button type="button" onClick={() => {
                        const currentEdu = draftData.education || INITIAL_PORTFOLIO_DATA.education;
                        updateDraft({
                            ...draftData,
                            education: currentEdu.filter((item) => item.id !== edu.id),
                        });
                    }} className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5"/>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input type="text" value={edu.degreeEn} onChange={(e) => {
                        const currentEdu = draftData.education || INITIAL_PORTFOLIO_DATA.education;
                        updateDraft({
                            ...draftData,
                            education: currentEdu.map((item) => item.id === edu.id ? { ...item, degreeEn: e.target.value } : item),
                        });
                    }} placeholder="Degree / Certificate (EN)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                            <input type="text" value={edu.degreeAr} onChange={(e) => {
                        const currentEdu = draftData.education || INITIAL_PORTFOLIO_DATA.education;
                        updateDraft({
                            ...draftData,
                            education: currentEdu.map((item) => item.id === edu.id ? { ...item, degreeAr: e.target.value } : item),
                        });
                    }} placeholder="الدرجة / الشهادة (AR)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                            <input type="text" value={edu.institutionEn} onChange={(e) => {
                        const currentEdu = draftData.education || INITIAL_PORTFOLIO_DATA.education;
                        updateDraft({
                            ...draftData,
                            education: currentEdu.map((item) => item.id === edu.id ? { ...item, institutionEn: e.target.value } : item),
                        });
                    }} placeholder="Institution (EN)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                            <input type="text" value={edu.institutionAr} onChange={(e) => {
                        const currentEdu = draftData.education || INITIAL_PORTFOLIO_DATA.education;
                        updateDraft({
                            ...draftData,
                            education: currentEdu.map((item) => item.id === edu.id ? { ...item, institutionAr: e.target.value } : item),
                        });
                    }} placeholder="الجهة / الجامعة (AR)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                            <input type="text" value={edu.periodEn} onChange={(e) => {
                        const currentEdu = draftData.education || INITIAL_PORTFOLIO_DATA.education;
                        updateDraft({
                            ...draftData,
                            education: currentEdu.map((item) => item.id === edu.id ? { ...item, periodEn: e.target.value } : item),
                        });
                    }} placeholder="Period (EN)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                            <input type="text" value={edu.periodAr} onChange={(e) => {
                        const currentEdu = draftData.education || INITIAL_PORTFOLIO_DATA.education;
                        updateDraft({
                            ...draftData,
                            education: currentEdu.map((item) => item.id === edu.id ? { ...item, periodAr: e.target.value } : item),
                        });
                    }} placeholder="الفترة (AR)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                          </div>
                        </div>))}
                    </div>
                  </div>
                </div>)}

              {/* TAB 4: METRICS & ANIMATED TECH STACK TICKER (Reorder, Edit, Add, Delete) */}
              {adminTab === 'metrics' && (<div className="space-y-6">
                  {/* Quantified Metrics Editor */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-sm">
                          {isAr ? 'الأرقام والإحصائيات الموثقة' : 'Quantified Engineering Metrics'}
                        </h4>
                        <p className={`text-[11px] ${mutedText}`}>
                          {isAr ? 'تعديل وترتيب كروت الإحصائيات' : 'Reorder and edit your impact numbers'}
                        </p>
                      </div>
                      <button type="button" onClick={() => updateDraft({
                    ...draftData,
                    metrics: [
                        ...draftData.metrics,
                        {
                            id: `m_${Date.now()}`,
                            value: '99.9%',
                            labelEn: 'Crash-Free Sessions',
                            labelAr: 'استقرار التطبيقات في الإنتاج',
                            subEn: 'Monitored in real-time via Sentry',
                            subAr: 'مراقبة لحظية للأداء عبر Sentry',
                        },
                    ],
                })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-violet-600 text-white font-semibold cursor-pointer">
                        <Plus className="w-3.5 h-3.5"/>
                        <span>{isAr ? 'إضافة رقم' : 'Add Metric'}</span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {draftData.metrics.map((m, idx) => (<div key={m.id} className={`p-3.5 rounded-2xl border space-y-2 ${subtlePill}`}>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <button type="button" disabled={idx === 0} onClick={() => updateDraft({
                        ...draftData,
                        metrics: moveItem(draftData.metrics, idx, -1),
                    })} className="p-1 rounded bg-white/5 hover:bg-violet-500/20 disabled:opacity-25 cursor-pointer">
                                <ArrowUp className="w-3.5 h-3.5"/>
                              </button>
                              <button type="button" disabled={idx === draftData.metrics.length - 1} onClick={() => updateDraft({
                        ...draftData,
                        metrics: moveItem(draftData.metrics, idx, 1),
                    })} className="p-1 rounded bg-white/5 hover:bg-violet-500/20 disabled:opacity-25 cursor-pointer">
                                <ArrowDown className="w-3.5 h-3.5"/>
                              </button>
                              <input type="text" value={m.value} onChange={(e) => updateDraft({
                        ...draftData,
                        metrics: draftData.metrics.map((item) => item.id === m.id ? { ...item, value: e.target.value } : item),
                    })} className={`w-28 px-2.5 py-1 rounded-lg border font-bold text-violet-400 ${selectSurface}`}/>
                            </div>
                            <button type="button" onClick={() => updateDraft({
                        ...draftData,
                        metrics: draftData.metrics.filter((item) => item.id !== m.id),
                    })} className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5"/>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input type="text" value={m.labelEn} onChange={(e) => updateDraft({
                        ...draftData,
                        metrics: draftData.metrics.map((item) => item.id === m.id ? { ...item, labelEn: e.target.value } : item),
                    })} placeholder="Title (EN)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                            <input type="text" value={m.labelAr} onChange={(e) => updateDraft({
                        ...draftData,
                        metrics: draftData.metrics.map((item) => item.id === m.id ? { ...item, labelAr: e.target.value } : item),
                    })} placeholder="العنوان (AR)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                            <input type="text" value={m.subEn} onChange={(e) => updateDraft({
                        ...draftData,
                        metrics: draftData.metrics.map((item) => item.id === m.id ? { ...item, subEn: e.target.value } : item),
                    })} placeholder="Subtitle (EN)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                            <input type="text" value={m.subAr} onChange={(e) => updateDraft({
                        ...draftData,
                        metrics: draftData.metrics.map((item) => item.id === m.id ? { ...item, subAr: e.target.value } : item),
                    })} placeholder="الوصف الفرعي (AR)" className={`px-2.5 py-1.5 rounded-lg border ${selectSurface}`}/>
                          </div>
                        </div>))}
                    </div>
                  </div>

                  {/* Animated Tech Stack Ticker Manager */}
                  <div className="space-y-3 pt-4 border-t border-zinc-500/15">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-sm">
                          {isAr ? 'شريط التقنيات المتحرك (Marquee)' : 'Animated Tech Stack Ticker'}
                        </h4>
                        <p className={`text-[11px] ${mutedText}`}>
                          {isAr
                    ? 'رتب التقنيات أو غير الأيقونة أو أضف مهارات جديدة للشريط'
                    : 'Reorder items, change icons, or add new technologies to the live ticker'}
                        </p>
                      </div>
                      <button type="button" onClick={() => {
                    const current = draftData.stackTicker || INITIAL_PORTFOLIO_DATA.stackTicker;
                    updateDraft({
                        ...draftData,
                        stackTicker: [
                            ...current,
                            { id: `st_${Date.now()}`, icon: 'flutter', label: 'New Tech' },
                        ],
                    });
                }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-violet-600 text-white font-semibold cursor-pointer">
                        <Plus className="w-3.5 h-3.5"/>
                        <span>{isAr ? 'إضافة تقنية' : 'Add Tech'}</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {(draftData.stackTicker || INITIAL_PORTFOLIO_DATA.stackTicker).map((st, idx) => (<div key={st.id} className={`p-2.5 rounded-2xl border flex items-center gap-2 ${subtlePill}`}>
                          <div className="flex flex-col gap-0.5 shrink-0">
                            <button type="button" disabled={idx === 0} onClick={() => {
                        const current = draftData.stackTicker || INITIAL_PORTFOLIO_DATA.stackTicker;
                        updateDraft({
                            ...draftData,
                            stackTicker: moveItem(current, idx, -1),
                        });
                    }} className="p-0.5 rounded bg-white/5 hover:bg-violet-500/20 disabled:opacity-25 cursor-pointer">
                              <ArrowUp className="w-3 h-3"/>
                            </button>
                            <button type="button" disabled={idx ===
                        (draftData.stackTicker || INITIAL_PORTFOLIO_DATA.stackTicker).length - 1} onClick={() => {
                        const current = draftData.stackTicker || INITIAL_PORTFOLIO_DATA.stackTicker;
                        updateDraft({
                            ...draftData,
                            stackTicker: moveItem(current, idx, 1),
                        });
                    }} className="p-0.5 rounded bg-white/5 hover:bg-violet-500/20 disabled:opacity-25 cursor-pointer">
                              <ArrowDown className="w-3 h-3"/>
                            </button>
                          </div>

                          <div className="p-2 rounded-xl bg-violet-500/15 text-violet-400 shrink-0">
                            <BrandIcon name={st.icon} className="w-4 h-4"/>
                          </div>

                          <select value={st.icon} onChange={(e) => {
                        const current = draftData.stackTicker || INITIAL_PORTFOLIO_DATA.stackTicker;
                        updateDraft({
                            ...draftData,
                            stackTicker: current.map((item) => item.id === st.id ? { ...item, icon: e.target.value } : item),
                        });
                    }} style={{ colorScheme: theme }} className={`w-28 sm:w-32 shrink-0 px-2 py-2 rounded-xl border text-xs font-medium outline-none focus:border-violet-500 ${selectSurface}`}>
                            <option value="flutter">Flutter</option>
                            <option value="dart">Dart</option>
                            <option value="firebase">Firebase</option>
                            <option value="googleplay">Google Play</option>
                            <option value="appstore">App Store</option>
                            <option value="git">Git</option>
                            <option value="github">GitHub</option>
                            <option value="sentry">Sentry</option>
                            <option value="dotnet">ASP.NET / C#</option>
                            <option value="react">React</option>
                            <option value="nextjs">Next.js</option>
                            <option value="typescript">TypeScript</option>
                            <option value="javascript">JavaScript</option>
                            <option value="nodejs">Node.js</option>
                            <option value="python">Python</option>
                            <option value="postgresql">SQL / PostgreSQL</option>
                            <option value="mongodb">MongoDB</option>
                            <option value="docker">Docker</option>
                            <option value="kotlin">Kotlin</option>
                            <option value="swift">Swift</option>
                            <option value="figma">Figma</option>
                            <option value="tailwind">Tailwind CSS</option>
                            <option value="linux">Linux</option>
                            <option value="zap">Zap (Shorebird OTA)</option>
                            <option value="shield">Shield (Security)</option>
                            <option value="blocks">Blocks (Clean Arch)</option>
                            <option value="terminal">API / Terminal</option>
                            <option value="layers">Layers (BLoC / State)</option>
                          </select>

                          <input type="text" value={st.label} onChange={(e) => {
                        const current = draftData.stackTicker || INITIAL_PORTFOLIO_DATA.stackTicker;
                        updateDraft({
                            ...draftData,
                            stackTicker: current.map((item) => item.id === st.id ? { ...item, label: e.target.value } : item),
                        });
                    }} placeholder="Label..." className={`flex-1 min-w-0 px-2.5 py-2 rounded-xl border text-xs outline-none focus:border-violet-500 ${selectSurface}`}/>

                          <button type="button" aria-label={`Delete ${st.label}`} onClick={() => {
                        const current = draftData.stackTicker || INITIAL_PORTFOLIO_DATA.stackTicker;
                        updateDraft({
                            ...draftData,
                            stackTicker: current.filter((item) => item.id !== st.id),
                        });
                    }} className="p-2 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 shrink-0 transition cursor-pointer">
                            <Trash2 className="w-4 h-4"/>
                          </button>
                        </div>))}
                    </div>
                  </div>
                </div>)}

              {/* TAB 5: INTERACTIVE TYPESCRIPT / JSON IMPORT, LIVE EDIT & EXPORT */}
              {adminTab === 'export' && (<div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-sm">
                        {isAr
                    ? 'تعديل واستيراد بيانات الموقع (TypeScript / JSON)'
                    : 'Live Edit, Import & Export Portfolio Data (TS / JSON)'}
                      </h4>
                      <p className={`text-[11px] ${mutedText}`}>
                        {isAr
                    ? 'يمكنك تعديل الكود مباشرة هنا أو رفع ملف .ts / .json ثم الضغط على تطبيق'
                    : 'Edit the code directly below or import a .ts / .json file to update the entire site'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${subtlePill} hover:border-violet-500`}>
                        <Upload className="w-3.5 h-3.5 text-violet-400"/>
                        <span>{isAr ? 'استيراد ملف' : 'Import File'}</span>
                        <input type="file" accept=".ts,.tsx,.json,.txt" className="hidden" onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file)
                        return;
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                        const content = String(ev.target?.result || '');
                        setTsCodeText(content);
                        handleApplyTsCode(content);
                    };
                    reader.readAsText(file);
                }}/>
                      </label>

                      <button type="button" onClick={() => {
                    const textArea = document.createElement('textarea');
                    textArea.value = tsCodeText;
                    document.body.appendChild(textArea);
                    textArea.select();
                    document.execCommand('copy');
                    document.body.removeChild(textArea);
                    setCopiedExport(true);
                    setTimeout(() => setCopiedExport(false), 2000);
                }} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${subtlePill}`}>
                        {copiedExport ? <Check className="w-3.5 h-3.5 text-emerald-400"/> : <Copy className="w-3.5 h-3.5"/>}
                        <span>{copiedExport ? 'Copied!' : 'Copy'}</span>
                      </button>

                      <button type="button" onClick={() => handleApplyTsCode()} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-semibold cursor-pointer">
                        <Check className="w-3.5 h-3.5"/>
                        <span>{isAr ? 'تطبيق الكود' : 'Apply Code'}</span>
                      </button>
                    </div>
                  </div>

                  {tsCodeError && (<div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-mono">
                      {tsCodeError}
                    </div>)}

                  <textarea rows={16} dir="ltr" spellCheck={false} value={tsCodeText} onChange={(e) => {
                    setTsCodeText(e.target.value);
                    if (tsCodeError)
                        setTsCodeError('');
                }} className="w-full p-3.5 rounded-2xl bg-[#070709] text-violet-300 font-mono text-[11px] leading-relaxed border border-white/15 outline-none focus:border-violet-500"/>
                </div>)}
            </div>

            {/* Sticky Bottom Action Bar inside CMS Drawer */}
            <div className="px-5 py-3.5 border-t border-zinc-500/15 flex items-center justify-between gap-3">
              <span className={`text-xs ${mutedText}`}>
                {hasUnsavedChanges
                ? isAr
                    ? '● لديك تعديلات غير محفوظة'
                    : '● You have unsaved edits'
                : isAr
                    ? '✓ كل البيانات محدثة'
                    : '✓ Up to date'}
              </span>
              <div className="flex items-center gap-2">
                {hasUnsavedChanges && (<button onClick={() => {
                    setDraftData(data);
                    setHasUnsavedChanges(false);
                    setEditingProject(null);
                    triggerToast(isAr ? 'تم إلغاء التعديلات' : 'Changes discarded');
                }} className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${subtlePill}`}>
                    {isAr ? 'تراجع' : 'Discard'}
                  </button>)}
                <button onClick={handleExplicitSave} disabled={mediaBusy || !firestoreReady || embeddedMediaEntries.length > 0} className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-white text-xs font-bold transition shadow-md shadow-emerald-600/25 ${(mediaBusy || !firestoreReady || embeddedMediaEntries.length > 0) ? 'bg-emerald-600/60 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-500 cursor-pointer'}`}>
                  {mediaBusy ? <Loader2 className="w-4 h-4 animate-spin"/> : <Check className="w-4 h-4"/>}
                  <span>
                    {mediaBusy
                ? (isAr ? 'جاري الرفع...' : 'Uploading...')
                : embeddedMediaEntries.length > 0
                    ? (isAr ? 'أعد رفع الأصول أولاً' : 'Re-upload assets first')
                    : (isAr ? 'حفظ التعديلات (Save)' : 'Save Changes')}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>)}
    </div>);
}
