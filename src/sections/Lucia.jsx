import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Users, Check } from "lucide-react";
import { SyndicateZoomStage } from "../components/ui/syndicate-zoom-stage";

const Lucia = () => {
  const sectionRef = useRef(null);
  const finalPhotoBoxRef = useRef(null);
  const finalPhotoImgRef = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      gsap.to('.img-box', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top center',
          end: '80% center',
          scrub: 1.5,
        },
        y: -120,
        duration: 1,
        ease: 'power1.inOut',
      });
    });
    return () => mm.revert();
  }, { scope: sectionRef });

  return (
    <>
      <section ref={sectionRef} className="lucia-life">
      <div className="flex flex-col gap-5 items-end img-box w-full lg:w-1/2 lg:ps-10 mt-4 lg:mt-96 z-10">
        <div className="lucia-1">
          <img src="/images/lucia-bvudet-1.jpg" alt="BVUDET Navi Mumbai presenter on GTA VI inspired stage" />
        </div>
        <div className="lucia-3">
          <img src="/images/lucia-bvudet-2.jpg" alt="BVUDET Navi Mumbai speaker addressing hackathon participants" />
        </div>
      </div>

      <div className="w-full lg:w-1/2 lucia-life-content z-20">
        <div className="max-w-xl lg:ps-32 ps-0 sm:ps-4">
          <div className="inline-block mb-4 max-w-full">
            <span className="tag !rotate-0 mb-0 text-[10px] sm:text-xs !tracking-[0.12em] sm:!tracking-[0.25em] px-3 sm:px-3.5 py-1.5 font-bold inline-flex items-center gap-1.5 bg-[#fff9cb] text-black shadow-[3px_3px_0px_#000]">
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>TEAM SQUAD PASS // 2-4 MEMBERS • ORGANISED BY HACK WITH INDIA</span>
            </span>
          </div>

          <h2 className="section-h1">THE SYNDICATE</h2>
          <h3 className="section-h2">500+ builders. 100+ teams. Zero elimination round.</h3>
          <p>
            Whether this is your first hackathon or your tenth, bring a squad of 2 to 4 students from engineering, technology, or allied streams across India. Choose one of <strong>7 Build for Bharat tracks</strong>, adapt to <strong>4 mandatory Feature Drops</strong>, and compete offline for <strong>₹1,50,000 across 6 cash awards</strong> at BVUDET, Kharghar, Navi Mumbai.
          </p>
        </div>

        {/* Comic Ticket Box */}
        <div className="max-w-xl lg:ms-32 lg:me-10 mx-0 sm:mx-4 comic-box bg-[#fff9cb] text-black p-4 sm:p-5 my-8 rounded-lg shadow-[6px_6px_0px_#e63946]">
          <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-3">
            <div>
              <span className="text-[10px] font-black uppercase text-[#e63946] tracking-wider block">
                DIRECT ENTRY • NO SHORTLISTING ROUND
              </span>
              <h3 className="font-round-bold text-xl font-black uppercase leading-tight">
                TEAM SQUAD PASS
              </h3>
            </div>
            <div className="text-right">
              <span className="text-xl sm:text-2xl font-round-bold font-black text-[#e63946]">₹2,000</span>
              <span className="text-[10px] font-bold block text-neutral-700">Per Team of 4</span>
            </div>
          </div>

          <ul className="text-xs space-y-1.5 font-bold">
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-700 shrink-0" />
              <span>8 Meals Included + Free 1-Night Outstation Accommodation</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-700 shrink-0" />
              <span>₹1,50,000 Pool (6 Cash Awards: ₹60k / ₹40k / ₹20k + 3×₹10k)</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-700 shrink-0" />
              <span>Certificates, Goodies, AI Credits &amp; .xyz Domains</span>
            </li>
          </ul>
        </div>

        <div ref={finalPhotoBoxRef} className="lucia-2 overflow-hidden">
          <img ref={finalPhotoImgRef} src="/images/lucia-bvudet-3.jpg" alt="BVUDET Navi Mumbai organiser speaking at GTA VI podium" />
        </div>

        <p className="max-w-xl lg:ps-32 ps-0 sm:ps-4 mt-6 text-sm text-gray-300">
          Open to students from engineering, technology and allied streams across India. Cross-college and interdisciplinary teams are encouraged. Carry your valid college ID card and personal laptop.
        </p>
      </div>
    </section>

      <SyndicateZoomStage
        sectionRef={sectionRef}
        photoBoxRef={finalPhotoBoxRef}
        photoImgRef={finalPhotoImgRef}
        imageSrc="/images/lucia-bvudet-3.jpg"
        imageAlt="BVUDET Navi Mumbai organiser speaking at GTA VI podium"
        nextSectionSelector="#timeline"
      />
    </>
  );
};

export default Lucia;
