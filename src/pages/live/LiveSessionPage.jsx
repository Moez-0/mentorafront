import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { 
  FiVideo, FiMic, FiMicOff, FiVideoOff, FiMessageSquare, 
  FiUsers, FiMonitor, FiUser, FiUserCheck, FiUserX,
  FiMessageCircle, FiBarChart2, FiAward, FiClock,
  FiEye, FiEyeOff, FiPhone, FiAlertCircle, FiCamera,
  FiShare2, FiSettings
} from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import { io } from 'socket.io-client';
import AgoraRTC from 'agora-rtc-sdk-ng';

const LiveSessionPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  
  // State variables
  const [isHost, setIsHost] = useState(user.role === 'mentor');
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [chatMessages, setChatMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [activeTool, setActiveTool] = useState('chat');
  const [participants, setParticipants] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [isFacialRecognitionActive, setIsFacialRecognitionActive] = useState(true);
  const [agoraInitialized, setAgoraInitialized] = useState(false);
  
  const [sessionStats, setSessionStats] = useState({
    attendance: 0,
    engagementScore: 75,
    questionsAsked: 0,
    avgResponseTime: '15s',
    focusStats: { focused: 0, distracted: 0 }
  });

  // Refs
  const localVideoRef = useRef(null);
  const remoteVideosContainerRef = useRef(null);
  const socketRef = useRef(null);
  const chatEndRef = useRef(null);
  const recordingTimerRef = useRef(null);
  const messageIdsRef = useRef(new Set());
  
  // Agora refs
  const agoraClientRef = useRef(null);
  const localTracksRef = useRef({
    audioTrack: null,
    videoTrack: null,
    screenTrack: null
  });
  const remoteUsersRef = useRef({});

  // Initialize Agora and Socket connection
  const initSession = async () => {
    try {
      // Initialize Socket.io connection
      socketRef.current = io('http://localhost:3001');
      
      // Set up socket event listeners
      setupSocketListeners();
      
      // Join the session
      socketRef.current.emit('join', { 
        sessionId: id, 
        userId: user.userId, 
        name: user.sub,
        isHost: isHost
      }, async (response) => {
        if (response.error) {
          console.error('Error joining session:', response.error);
          return;
        }
        
        // Initialize Agora with the received credentials
        await initAgora(response);
      });
      
    } catch (err) {
      console.error('Error initializing session:', err);
      addSystemMessage('Failed to initialize session');
    }
  };

  // Initialize Agora RTC
  const initAgora = async ({ appId, channel, token, uid }) => {
    try {
      // Create Agora client
      agoraClientRef.current = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
      
      // Set up event listeners
      agoraClientRef.current.on('user-published', handleUserPublished);
      agoraClientRef.current.on('user-unpublished', handleUserUnpublished);
      agoraClientRef.current.on('user-left', handleUserLeft);
      
      // Join the channel
      await agoraClientRef.current.join(appId, channel, token, uid);
      console.log('Successfully joined Agora channel:', channel);
      
      // Create and publish local tracks
      await createLocalTracks();
      
      setAgoraInitialized(true);
    } catch (error) {
      console.error('Agora initialization error:', error);
      addSystemMessage('Failed to initialize video/audio');
    }
  };

  // Create and publish local tracks
  const createLocalTracks = async () => {
    try {
      // Create audio and video tracks
      const [microphoneTrack, cameraTrack] = await AgoraRTC.createMicrophoneAndCameraTracks(
        {}, 
        {
          encoderConfig: {
            width: { min: 640, ideal: 1280, max: 1920 },
            height: { min: 480, ideal: 720, max: 1080 },
            frameRate: { min: 15, ideal: 24, max: 30 },
            bitrateMin: 600,
            bitrateMax: 2000,
          }
        }
      );
      
      // Store tracks
      localTracksRef.current.audioTrack = microphoneTrack;
      localTracksRef.current.videoTrack = cameraTrack;
      
      // Set initial mute states
      microphoneTrack.setMuted(isMuted);
      cameraTrack.setMuted(isVideoOff);
      
      // Play local track
      if (localVideoRef.current) {
        cameraTrack.play(localVideoRef.current, { fit: 'cover' });
      }
      
      // Publish tracks
      await agoraClientRef.current.publish([microphoneTrack, cameraTrack]);
      console.log('Local tracks published successfully');
    } catch (error) {
      console.error('Error creating local tracks:', error);
      addSystemMessage('Failed to access microphone/camera');
    }
  };


  const setupSocketListeners = () => {
    // Participants update
    socketRef.current.on('participantsUpdate', (updatedParticipants) => {
      setParticipants(updatedParticipants);
      setSessionStats(prev => ({
        ...prev,
        attendance: updatedParticipants.length,
        focusStats: {
          focused: Math.floor(updatedParticipants.length * 0.7),
          distracted: Math.floor(updatedParticipants.length * 0.3)
        }
      }));
    });
    

    socketRef.current.on('chatHistory', (messages) => {
      const uniqueMessages = messages.filter(msg => !messageIdsRef.current.has(msg.id));
      uniqueMessages.forEach(msg => messageIdsRef.current.add(msg.id));
      setChatMessages(prev => [...prev, ...uniqueMessages]);
    });
    
    socketRef.current.on('newMessage', (message) => {
      if (!messageIdsRef.current.has(message.id)) {
        messageIdsRef.current.add(message.id);
        setChatMessages(prev => [...prev, message]);
      }
    });
    

    socketRef.current.on('questionsHistory', (questions) => {
      const uniqueQuestions = questions.filter(q => !messageIdsRef.current.has(q.id));
      uniqueQuestions.forEach(q => messageIdsRef.current.add(q.id));
      setQuestions(prev => [...prev, ...uniqueQuestions]);
    });
    
    socketRef.current.on('newQuestion', (question) => {
      if (!messageIdsRef.current.has(question.id)) {
        messageIdsRef.current.add(question.id);
        setQuestions(prev => [...prev, question]);
        setSessionStats(prev => ({
          ...prev,
          questionsAsked: prev.questionsAsked + 1
        }));
      }
    });
    
    socketRef.current.on('questionAnswered', (questionId) => {
      setQuestions(prev => prev.map(q => q.id === questionId ? { ...q, answered: true } : q));
    });
    
    socketRef.current.on('sessionEnded', () => {
      alert('The host has ended the session');
      
      handleLeaveSession();
    });
  };


  const handleUserPublished = async (user, mediaType) => {
  try {

    await agoraClientRef.current.subscribe(user, mediaType);
    
    console.log(`User ${user.uid} published ${mediaType}`);

    if (mediaType === 'video') {

      const playerContainer = document.createElement('div');
      playerContainer.id = `remote-video-${user.uid}`;
      playerContainer.className = 'remote-video-container'; 
      playerContainer.style.width = '240px';
      playerContainer.style.height = '180px';
      playerContainer.style.margin = '5px';
      playerContainer.style.position = 'relative';

  
      const videoElement = document.createElement('div');
      videoElement.id = `video-${user.uid}`;
      videoElement.style.width = '100%';
      videoElement.style.height = '100%';

   
      const infoDiv = document.createElement('div');
      infoDiv.className = 'participant-info';
      infoDiv.style.position = 'absolute';
      infoDiv.style.bottom = '0';
      infoDiv.style.left = '0';
      infoDiv.style.right = '0';
      infoDiv.style.backgroundColor = 'rgba(0,0,0,0.5)';
      infoDiv.style.color = 'white';
      infoDiv.style.padding = '4px';
      infoDiv.style.fontSize = '12px';

      const participant = participants.find(p => p.id === user.uid.toString());
      const nameText = participant ? `${participant.name}${participant.isHost ? ' (Host)' : ''}` : `User ${user.uid}`;
      infoDiv.textContent = nameText;

      playerContainer.appendChild(videoElement);
      playerContainer.appendChild(infoDiv);
      remoteVideosContainerRef.current.appendChild(playerContainer);


      user.videoTrack.play(`video-${user.uid}`);

      console.log(`Playing remote video for user ${user.uid}`);
    }

    if (mediaType === 'audio') {
      user.audioTrack.play();
      console.log(`Playing remote audio for user ${user.uid}`);
    }

    remoteUsersRef.current[user.uid] = user;
  } catch (error) {
    console.error('Error handling user published:', error);
    addSystemMessage(`Failed to display video for participant: ${error.message}`);
  }
};

useEffect(() => {
  const interval = setInterval(() => {
    console.log('Remote users:', remoteUsersRef.current);
    console.log('Participants:', participants);
  }, 5000);

  return () => clearInterval(interval);
}, []);
  

  const handleUserUnpublished = (user, mediaType) => {
    if (mediaType === 'video') {
      const videoElement = document.getElementById(`remote-video-${user.uid}`);
      if (videoElement) {
        videoElement.remove();
      }
    }
  };
  
  // Handle remote user left
  const handleUserLeft = (user) => {
    const videoElement = document.getElementById(`remote-video-${user.uid}`);
    if (videoElement) {
      videoElement.remove();
    }
    delete remoteUsersRef.current[user.uid];
  };
  
  // Toggle audio mute
  const toggleMute = () => {
    const newMuteState = !isMuted;
    setIsMuted(newMuteState);
    
    if (localTracksRef.current.audioTrack) {
      localTracksRef.current.audioTrack.setMuted(newMuteState);
    }
  };
  
  // Toggle video
  const toggleVideo = async () => {
    const newVideoState = !isVideoOff;
    setIsVideoOff(newVideoState);
    
    if (localTracksRef.current.videoTrack) {
      localTracksRef.current.videoTrack.setMuted(newVideoState);
      
      // If turning video back on and we're screen sharing, stop screen share
      if (!newVideoState && isScreenSharing) {
        await toggleScreenShare();
      }
    }
  };
  
  // Toggle screen sharing
  const toggleScreenShare = async () => {
    try {
      if (isScreenSharing) {
        // Stop screen sharing
        if (localTracksRef.current.screenTrack) {
          await agoraClientRef.current.unpublish(localTracksRef.current.screenTrack);
          localTracksRef.current.screenTrack.close();
          localTracksRef.current.screenTrack = null;
        }
        
        // Publish camera track again if video is not off
        if (!isVideoOff && localTracksRef.current.videoTrack) {
          await agoraClientRef.current.publish(localTracksRef.current.videoTrack);
          localTracksRef.current.videoTrack.play(localVideoRef.current, { fit: 'cover' });
        }
        
        setIsScreenSharing(false);
      } else {
        // Start screen sharing
        const screenTrack = await AgoraRTC.createScreenVideoTrack({
          encoderConfig: '1080p_1',
        }, 'disable');
        
        // Unpublish camera track
        if (localTracksRef.current.videoTrack) {
          await agoraClientRef.current.unpublish(localTracksRef.current.videoTrack);
        }
        
        // Publish screen track
        await agoraClientRef.current.publish(screenTrack);
        
        // Play screen share in local video element
        screenTrack.play(localVideoRef.current, { fit: 'contain' });
        
        // Store screen track
        localTracksRef.current.screenTrack = screenTrack;
        
        setIsScreenSharing(true);
      }
    } catch (err) {
      console.error('Error toggling screen share:', err);
      addSystemMessage('Screen sharing failed: ' + err.message);
    }
  };

  // Cleanup Agora resources
  const cleanupAgora = async () => {
    try {
      // Leave Agora channel if joined
      if (agoraClientRef.current) {
        await agoraClientRef.current.leave();
      }
      
      // Close all local tracks
      if (localTracksRef.current.audioTrack) {
        localTracksRef.current.audioTrack.close();
      }
      if (localTracksRef.current.videoTrack) {
        localTracksRef.current.videoTrack.close();
      }
      if (localTracksRef.current.screenTrack) {
        localTracksRef.current.screenTrack.close();
      }
      
      // Clear references
      localTracksRef.current = {
        audioTrack: null,
        videoTrack: null,
        screenTrack: null
      };
      
      setAgoraInitialized(false);
    } catch (error) {
      console.error('Error during Agora cleanup:', error);
    }
  };

  // Handle leaving the session
  const handleLeaveSession = () => {
    if (socketRef.current) {
      socketRef.current.emit('leave', { sessionId: id, userId: user.userId });
      socketRef.current.disconnect();
    }
    
    cleanupAgora();
 
  };

  // Initialize session
  useEffect(() => {
    initSession();
    
    return () => {
      handleLeaveSession();
    };
  }, [id]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);
 
  
  // Toggle recording
  const toggleRecording = () => {
    if (isRecording) {
      clearInterval(recordingTimerRef.current);
      setIsRecording(false);
      setRecordingTime(0);
      addSystemMessage('Session recording has been saved');
    } else {
      setIsRecording(true);
      const startTime = Date.now();
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
      addSystemMessage('Session recording has started');
    }
  };
  
  // Toggle facial recognition
  const toggleFacialRecognition = () => {
    const newStatus = !isFacialRecognitionActive;
    setIsFacialRecognitionActive(newStatus);
    addSystemMessage(`Facial recognition ${newStatus ? 'enabled' : 'disabled'}`);
    
    if (socketRef.current) {
      socketRef.current.emit('updateFocus', { 
        sessionId: id, 
        isActive: newStatus,
        stats: {
          focused: newStatus ? Math.floor(participants.length * 0.7) : participants.length,
          distracted: newStatus ? Math.floor(participants.length * 0.3) : 0
        }
      });
    }
  };
  
  // Add system message
  const addSystemMessage = (message) => {
    const newMessage = {
      id: Date.now(),
      sender: 'System',
      message,
      timestamp: new Date().toLocaleTimeString(),
      isSystem: true
    };
    
    if (socketRef.current && !messageIdsRef.current.has(newMessage.id)) {
      messageIdsRef.current.add(newMessage.id);
      socketRef.current.emit('newMessage', { 
        sessionId: id, 
        message: newMessage 
      });
    }
    
    setChatMessages(prev => [...prev, newMessage]);
  };
  
  // Handle sending chat messages
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (messageInput.trim() === '') return;
    
    const newMessage = {
      id: Date.now(),
      sender: isHost ? `${user.sub} (Host)` : user.sub,
      message: messageInput,
      timestamp: new Date().toLocaleTimeString(),
      isSystem: false
    };
    
    if (socketRef.current && !messageIdsRef.current.has(newMessage.id)) {
      messageIdsRef.current.add(newMessage.id);
      socketRef.current.emit('newMessage', { 
        sessionId: id, 
        message: newMessage 
      });
    }
    
    setMessageInput('');
  };
  
  // Handle questions
  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (newQuestion.trim() === '') return;
    
    const question = {
      id: Date.now(),
      student: user.sub,
      question: newQuestion,
      timestamp: new Date().toLocaleTimeString(),
      answered: false
    };
    
    if (socketRef.current && !messageIdsRef.current.has(question.id)) {
      messageIdsRef.current.add(question.id);
      socketRef.current.emit('newQuestion', { 
        sessionId: id, 
        question 
      });
    }
    
    setNewQuestion('');
  };
  
  const handleAnswerQuestion = (questionId) => {
    if (socketRef.current) {
      socketRef.current.emit('answerQuestion', { 
        sessionId: id, 
        questionId 
      });
    }
  };
  
  const handleRaiseHand = () => {
    addSystemMessage(`${user.sub} raised their hand`);
  };
  
  const handleEndSession = () => {
    if (window.confirm('Are you sure you want to end the session?')) {
      if (socketRef.current) {
        socketRef.current.emit('endSession', { sessionId: id });
      }
    }
  };
  
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20">
      {/* Header */}
      <header className="bg-gray-100 py-3 px-6 flex justify-between items-center border-b border-gray-200">
        <div>
          <h1 className="text-xl font-bold">Live Session</h1>
          <p className="text-gray-600 text-sm">
            {isHost ? 'Host' : 'Participant'} • {user.sub}
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center text-sm bg-white border border-gray-200 px-3 py-1 rounded-full">
            <FiUsers className="mr-2 text-teal-600" />
            <span>{participants.length} participants</span>
          </div>
          {isHost && (
            <>
              <button 
                onClick={toggleFacialRecognition}
                className={`flex items-center text-sm px-3 py-1 rounded-full ${isFacialRecognitionActive ? 'bg-teal-100 text-teal-600' : 'bg-gray-100 text-gray-600'} border border-gray-300`}
              >
                {isFacialRecognitionActive ? <FiUserCheck className="mr-2" /> : <FiUserX className="mr-2" />}
                <span>AI Tracking</span>
              </button>
              <button 
                onClick={toggleRecording}
                className={`flex items-center text-sm px-3 py-1 rounded-full ${isRecording ? 'bg-red-100 text-red-600' : 'bg-white text-gray-700'} border border-gray-300`}
              >
                <FiCamera className={`mr-2 ${isRecording ? 'animate-pulse' : ''}`} />
                {isRecording ? `Recording: ${formatTime(recordingTime)}` : 'Record'}
              </button>
            </>
          )}
        </div>
      </header>

      <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)]">
        {/* Video Area */}
        <div className="lg:w-3/4 bg-gray-100 relative">
          {/* Main video display */}
          <div className="h-3/4 border-b border-gray-200 relative bg-gray-800">
            {isScreenSharing ? (
              <video 
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center">
                {/* This will show the host's video or a placeholder */}
                {participants.find(p => p.isHost) ? (
                  <video 
                    id={`remote-video-${participants.find(p => p.isHost)?.socketId}`}
                    autoPlay
                    playsInline
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="text-white text-lg">Waiting for host...</div>
                )}
              </div>
            )}
            
            {/* Local video preview */}
            {!isVideoOff && (
              <div className="absolute bottom-4 right-4 w-48 h-36 bg-gray-800 rounded-lg overflow-hidden border-2 border-white shadow-lg">
                <video 
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            
            {/* Controls */}
            <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-4">
              <button 
                onClick={toggleMute}
                className={`p-3 rounded-full ${isMuted ? 'bg-red-100 text-red-600' : 'bg-white text-gray-700'} border border-gray-300`}
              >
                {isMuted ? <FiMicOff /> : <FiMic />}
              </button>
              
              <button 
                onClick={toggleVideo}
                className={`p-3 rounded-full ${isVideoOff ? 'bg-red-100 text-red-600' : 'bg-white text-gray-700'} border border-gray-300`}
              >
                {isVideoOff ? <FiVideoOff /> : <FiVideo />}
              </button>
              
              <button 
                onClick={toggleScreenShare}
                className={`p-3 rounded-full ${isScreenSharing ? 'bg-teal-100 text-teal-600' : 'bg-white text-gray-700'} border border-gray-300`}
              >
                <FiMonitor />
              </button>
              
              {isHost && (
                <button 
                  onClick={handleEndSession}
                  className="p-3 rounded-full bg-red-600 hover:bg-red-700 text-white"
                >
                  End Session
                </button>
              )}
            </div>
          </div>
          
          {/* Participants grid */}
          <div className="h-1/4 p-4 overflow-x-auto">
            <div 
              ref={remoteVideosContainerRef}
              className="flex space-x-4 h-full"
            >
              {/* Remote videos will be added here dynamically */}
            </div>
          </div>
        </div>
        
        {/* Sidebar - Chat and AI Tools */}
        <div className="lg:w-1/4 bg-white border-l border-gray-200 flex flex-col shadow-lg">
          {/* Tab selector */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTool('chat')}
              className={`flex-1 py-3 text-center ${activeTool === 'chat' ? 'border-b-2 border-teal-600 text-teal-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <FiMessageSquare className="inline mr-2" />
              Chat
            </button>
            <button
              onClick={() => setActiveTool('questions')}
              className={`flex-1 py-3 text-center ${activeTool === 'questions' ? 'border-b-2 border-teal-600 text-teal-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <FiMessageCircle className="inline mr-2" />
              Q&A ({questions.length})
            </button>
            {isHost && (
              <button
                onClick={() => setActiveTool('engagement')}
                className={`flex-1 py-3 text-center ${activeTool === 'engagement' ? 'border-b-2 border-teal-600 text-teal-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <FiBarChart2 className="inline mr-2" />
                AI Tools
              </button>
            )}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-y-auto">
            {activeTool === 'chat' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 p-4 overflow-y-auto">
                  {chatMessages.map(msg => (
                    <div 
                      key={msg.id} 
                      className={`mb-4 ${msg.isSystem ? 'text-center text-gray-500 text-xs' : ''}`}
                    >
                      {!msg.isSystem && (
                        <div className="flex items-start">
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold">
                            {msg.sender.charAt(0)}
                          </div>
                          <div className="ml-2">
                            <div className="flex items-center">
                              <p className="font-semibold text-sm">{msg.sender}</p>
                              <span className="ml-2 text-xs text-gray-500">{msg.timestamp}</span>
                            </div>
                            <p className="text-sm mt-1">{msg.message}</p>
                          </div>
                        </div>
                      )}
                      {msg.isSystem && (
                        <p className="text-xs text-gray-500 py-2">{msg.message}</p>
                      )}
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
                <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
                  <div className="flex">
                    <input
                      type="text"
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      placeholder={isHost ? "Send a message to participants..." : "Ask a question or send a message..."}
                      className="flex-1 bg-gray-100 rounded-l-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-teal-600 border border-gray-300"
                    />
                    <button 
                      type="submit"
                      className="bg-teal-600 hover:bg-teal-700 text-white rounded-r-lg px-4 py-2 text-sm"
                    >
                      Send
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeTool === 'questions' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 p-4 overflow-y-auto">
                  <h3 className="font-semibold mb-4">Student Questions</h3>
                  {questions.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No questions yet</p>
                  ) : (
                    <div className="space-y-4">
                      {questions.map(q => (
                        <div 
                          key={q.id} 
                          className={`p-3 rounded-lg ${q.answered ? 'bg-gray-100' : 'bg-teal-50 border-l-4 border-teal-600'}`}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{q.question}</p>
                              <p className="text-xs text-gray-500 mt-1">Asked by {q.student} • {q.timestamp}</p>
                            </div>
                          </div>
                          {isHost && !q.answered && (
                            <button 
                              onClick={() => handleAnswerQuestion(q.id)}
                              className="mt-2 text-xs bg-teal-600 hover:bg-teal-700 text-white px-2 py-1 rounded"
                            >
                              Mark as answered
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {!isHost && (
                  <form onSubmit={handleAddQuestion} className="p-4 border-t border-gray-200">
                    <div className="flex">
                      <input
                        type="text"
                        value={newQuestion}
                        onChange={(e) => setNewQuestion(e.target.value)}
                        placeholder="Ask a question..."
                        className="flex-1 bg-gray-100 rounded-l-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-teal-600 border border-gray-300"
                      />
                      <button 
                        type="submit"
                        className="bg-teal-600 hover:bg-teal-700 text-white rounded-r-lg px-4 py-2 text-sm"
                      >
                        Ask
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {isHost && activeTool === 'engagement' && (
              <div className="p-4">
                <h3 className="font-semibold mb-4">AI Session Assistant</h3>
                
                {/* Facial Recognition Toggle */}
                <div className="bg-teal-50 rounded-lg p-4 mb-4 border border-teal-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      {isFacialRecognitionActive ? (
                        <FiUserCheck className="text-teal-600 mr-2" />
                      ) : (
                        <FiUserX className="text-gray-500 mr-2" />
                      )}
                      <div>
                        <p className="font-medium">Facial Recognition</p>
                        <p className="text-xs text-gray-600">
                          {isFacialRecognitionActive ? 'Active - Tracking participant focus' : 'Inactive - Focus data not available'}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={toggleFacialRecognition}
                      className={`px-3 py-1 rounded-full text-sm ${isFacialRecognitionActive ? 'bg-teal-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                    >
                      {isFacialRecognitionActive ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>
                
                {/* Engagement Stats */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-teal-50 p-3 rounded-lg border border-teal-100">
                    <div className="flex items-center">
                      <FiAward className="text-pink-500 mr-2" />
                      <div>
                        <p className="text-xs text-gray-600">Engagement</p>
                        <p className="font-semibold">{sessionStats.engagementScore}/100</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-teal-50 p-3 rounded-lg border border-teal-100">
                    <div className="flex items-center">
                      <FiUsers className="text-teal-600 mr-2" />
                      <div>
                        <p className="text-xs text-gray-600">Attendance</p>
                        <p className="font-semibold">{sessionStats.attendance}</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-teal-50 p-3 rounded-lg border border-teal-100">
                    <div className="flex items-center">
                      <FiMessageCircle className="text-teal-500 mr-2" />
                      <div>
                        <p className="text-xs text-gray-600">Questions</p>
                        <p className="font-semibold">{sessionStats.questionsAsked}</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-teal-50 p-3 rounded-lg border border-teal-100">
                    <div className="flex items-center">
                      <FiClock className="text-yellow-500 mr-2" />
                      <div>
                        <p className="text-xs text-gray-600">Avg Response</p>
                        <p className="font-semibold">{sessionStats.avgResponseTime}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Focus Tracking */}
                {isFacialRecognitionActive && (
                  <div className="bg-yellow-50 rounded-lg p-4 mb-4 border border-yellow-100">
                    <h4 className="font-medium mb-3 flex items-center">
                      <FiEye className="text-yellow-600 mr-2" />
                      Participant Focus
                    </h4>
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center">
                        <FiEye className="text-green-500 mr-1" />
                        <span className="text-sm">Focused: {sessionStats.focusStats.focused}</span>
                      </div>
                      <div className="flex items-center">
                        <FiEyeOff className="text-red-500 mr-1" />
                        <span className="text-sm">Distracted: {sessionStats.focusStats.distracted}</span>
                      </div>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-green-500 to-yellow-500" 
                        style={{ width: `${(sessionStats.focusStats.focused / sessionStats.attendance) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Engagement Suggestions */}
                <div className="bg-teal-50 rounded-lg p-4 mb-6 border border-teal-100">
                  <h4 className="font-medium mb-3 flex items-center">
                    <FiAward className="text-teal-600 mr-2" />
                    AI Suggestions
                  </h4>
                  <ul className="text-sm space-y-2">
                    {isFacialRecognitionActive ? (
                      <>
                        <li className="flex items-start">
                          <span className="text-teal-600 mr-2">•</span>
                          <span>Engagement is {sessionStats.engagementScore > 70 ? 'high' : 'low'}. Consider {sessionStats.engagementScore > 70 ? 'adding a quick poll' : 'asking more questions'}.</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-teal-600 mr-2">•</span>
                          <span>{participants.filter(p => !p.isSpeaking).length} students haven't participated yet.</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-teal-600 mr-2">•</span>
                          <span>{sessionStats.focusStats.distracted} participants seem distracted.</span>
                        </li>
                      </>
                    ) : (
                      <li className="flex items-start">
                        <span className="text-teal-600 mr-2">•</span>
                        <span>Enable facial recognition for detailed engagement analytics.</span>
                      </li>
                    )}
                  </ul>
                </div>

                {/* Quick Actions */}
                <div className="space-y-3">
                  <button className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700">
                    <FiMonitor className="mr-2" /> Launch Poll
                  </button>
                  <button className="w-full flex items-center justify-center px-4 py-2 border border-teal-600 text-sm font-medium rounded-md text-teal-600 bg-white hover:bg-teal-50">
                    <FiSettings className="mr-2" /> Engagement Settings
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveSessionPage;