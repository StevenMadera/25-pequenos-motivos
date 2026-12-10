import { AnimatePresence, motion } from 'framer-motion'
interface Props { phrase:string; signature?:string; final?:boolean; reduced?:boolean }
export default function PhraseRibbon({phrase,signature,final=false,reduced=false}:Props) {
 return <AnimatePresence mode="wait"><motion.div key={phrase} className={`d9-ribbon ${final?'is-final':''}`} initial={{opacity:0,y:reduced?0:12,filter:reduced?'blur(0px)':'blur(7px)'}} animate={{opacity:1,y:0,filter:'blur(0px)'}} exit={{opacity:0,y:reduced?0:-7,filter:reduced?'blur(0px)':'blur(5px)'}} transition={{duration:reduced ? 0.25 : 0.75}}>
  <span>{phrase}</span>{signature&&<b>{signature}</b>}
 </motion.div></AnimatePresence>
}
