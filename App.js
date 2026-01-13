import React, {useEffect,useRef,useState} from "react";
import {StyleSheet,View,Text,TouchableOpacity,SafeAreaView} from "react-native";
import createAgoraRtcEngine,{
  ChannelProfileType,
  ClientRoleType,
  RtcSurfaceView,
} from "react-native-agora";

const appId = 'db3c3ab429f3410081a2dcb9e70cf4ae';
const chanelName = "do-an-video";

export default function App(){
  const engine = useRef(null);
  const [joined, setJoined] = useState(false);
  const [remoteUid,setRemoteUid] = useState(0);

  useEffect(()=>{
    initAgora();
    return ()=>{
      engine.current?.release(); // giai phong khi thoat app
    }
  },[]) 

  const initAgora= async()=>{
    try {
      engine.current = createAgoraRtcEngine();
      engine.current.initialize({appId});

      // đăng ký sự kiện để biết người khác tham gia
      engine.current.registerEventHandler({
       onJoinChannelSuccess:()=>{
         setJoined(true);
       },
       onUserJoined:(connection,uid)=>{
         setRemoteUid(uid);
       },
       onUserLeft:()=>{
         setRemoteUid(0);
       }
      })
      engine.current.enableVideo();
      engine.current.startPreview();

    } catch (e) {
      console.log('Lỗi khởi tạo:', e);
    }
  }
  const joinChannel=()=>{
    engine.current?.joinChannel('',chanelName,0,{
      clientRoleType:ClientRoleType.ClientRoleBroadcaster,
      ChannelProfileType:ChannelProfileType.ChannelProfileCommunication,
    })
  }
  return (
    <SafeAreaView 
    style={styles.container}
    >
     <Text style={styles.title}>Agora Video Call</Text>
     <View
     style={styles.videoContainer}
     >
      {/* Video của bản thân (Local) */}
      <RtcSurfaceView 
      canvas={{uid:0}} style={styles.localVideo}
      />
      {/* Video của người khác (Remote) */}
      (remoteUid !== 0 ?(
        <RtcSurfaceView 
        canvas={{uid:remoteUid}} style={styles.remoteVideo}
        />
      ):({
      <View style={styles.waiting}><Text>Đang đợi người khác...</Text></View>
      }))
     </View>
     <TouchableOpacity style={styles.button} onPress={joinChannel}>
        <Text style={{color: 'white'}}>Bắt đầu cuộc gọi</Text>
      </TouchableOpacity>
    </SafeAreaView>

  )
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  title: { fontSize: 20, textAlign: 'center', marginVertical: 10 },
  videoContainer: { flex: 1, padding: 10 },
  localVideo: { width: 150, height: 200, position: 'absolute', top: 10, right: 10, zIndex: 10 },
  remoteVideo: { flex: 1, backgroundColor: '#000' },
  waiting: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#eee' },
  button: { backgroundColor: '#007AFF', padding: 15, margin: 20, alignItems: 'center', borderRadius: 10 }
});
