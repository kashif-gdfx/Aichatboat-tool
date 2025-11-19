
import React, { useEffect, useState } from "react";
import { checkHeading, replaceHeadingStars } from "../Helper";

const Answers = ({ ans, itemIndex }) => {

  console.log( ans, itemIndex);
  
const[heading,setHeading]=useState(false);
const[answer,setAnswer,type]=useState(ans);



    useEffect(() => {
    setHeading(checkHeading(ans));
    setAnswer(replaceHeadingStars(ans));
  }, [ans]);




  return (
    <>
  

    {heading? <span className="text-lg block">{answer}</span>:
     <span className={type=='q'?'pl-1':'pl-5'}>{answer}</span>}
    </>
  );
};

export default Answers;
