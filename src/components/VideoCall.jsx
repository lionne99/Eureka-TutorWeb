import { ZegoUIKitPrebuilt } from "@zegocloud/zego-uikit-prebuilt";
import { useParams } from "react-router-dom";
import { APP_ID, SECRET } from "./Config";
import { useEffect, useRef } from "react";

function VideoCall() {
  const { room } = useParams();
  const videoContainerRef = useRef(null);
  const zegoInstanceRef = useRef(null); // Create a ref to store the Zego instance

  const myMeeting = () => {
    // Check if a Zego instance already exists
    if (zegoInstanceRef.current) {
      return;
    }

    const appID = APP_ID;
    const serverSecret = SECRET;
    const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
      appID,
      serverSecret,
      room,
      Date.now().toString(),
      "Your Name"
    );

    const zp = ZegoUIKitPrebuilt.create(kitToken);
    zegoInstanceRef.current = zp; // Store the instance in the ref

    zp.joinRoom({
      container: videoContainerRef.current,
      sharedLinks: [
        {
          name: "Personal link",
          url:
            window.location.protocol +
            "//" +
            window.location.host +
            window.location.pathname,
        },
      ],
      scenario: {
        mode: ZegoUIKitPrebuilt.OneONoneCall,
      },
    });
  };

  useEffect(() => {
    myMeeting();
  }, []);

  return <div ref={videoContainerRef}></div>;
}

export default VideoCall;