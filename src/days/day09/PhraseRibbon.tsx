import { AnimatePresence, motion } from 'framer-motion'
interface Props { phrase:string; signature?:string; final?:boolean }
export default function PhraseRibbon({phrase,signature,final=false}:Props) {
 return <AnimatePresence mode="wait"><motion.div key={phrase} className={`d9-ribbon ${final?'is-final':''}`} initial={{opacity:0,y:12,filter:'blur(7px)'}} animate={{opacity:1,y:0,filter:'blur(0px)'}} exit={{opacity:0,y:-7,filter:'blur(5px)'}} transition={{duration:.75}}>
  <span>{phrase}</span>{signature&&<b>{signature}</b>}
 </motion.div></AnimatePresence>
}
