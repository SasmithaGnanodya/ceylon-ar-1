"use client";

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export default function ScreenMirroring() {
  const [isSharing, setIsSharing] = useState(false);
  const [localSdp, setLocalSdp] = useState('');
  const [remoteSdp, setRemoteSdp] = useState('');
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);

  const setupPeerConnection = () => {
    const pc = new RTCPeerConnection();
    peerConnectionRef.current = pc;

    pc.ontrack = event => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    pc.onicegatheringstatechange = () => {
      if (pc.iceGatheringState === 'complete') {
        setLocalSdp(JSON.stringify(pc.localDescription));
      }
    };

    return pc;
  }

  const startSharing = async () => {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = stream;
    }

    const pc = setupPeerConnection();
    stream.getTracks().forEach(track => pc.addTrack(track, stream));

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    setIsSharing(true);
  };

  const createAnswer = async () => {
    const pc = setupPeerConnection();
    await pc.setRemoteDescription(JSON.parse(remoteSdp));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
  };

  const addAnswer = async () => {
    if (peerConnectionRef.current) {
      await peerConnectionRef.current.setRemoteDescription(JSON.parse(remoteSdp));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex space-x-4">
        <Button onClick={startSharing} disabled={isSharing}>
          1. Start Sharing (Sharer)
        </Button>
      </div>

      <div className="space-y-2">
        <Label>Your SDP (Offer/Answer)</Label>
        <Textarea value={localSdp} readOnly placeholder="Your SDP will appear here..." />
      </div>

      <div className="space-y-2">
        <Label>Remote SDP (Offer/Answer)</Label>
        <Textarea
          value={remoteSdp}
          onChange={e => setRemoteSdp(e.target.value)}
          placeholder="Paste the remote SDP here..."
        />
      </div>

      <div className="flex space-x-4">
        <Button onClick={createAnswer}>2. Create Answer (Receiver)</Button>
        <Button onClick={addAnswer}>3. Add Answer (Sharer)</Button>
      </div>


      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h3 className="text-lg font-semibold">Your Screen</h3>
          <video ref={localVideoRef} autoPlay muted playsInline className="w-full border bg-black"></video>
        </div>
        <div>
          <h3 className="text-lg font-semibold">Remote Screen</h3>
          <video ref={remoteVideoRef} autoPlay playsInline className="w-full border bg-black"></video>
        </div>
      </div>
    </div>
  );
}
