import { ClubFooter } from "../components/ui/club-footer";

const Outro = ({ onOpenRegister, onOpenSponsors }) => {
  return (
    <ClubFooter
      onOpenRegister={onOpenRegister}
      onOpenSponsors={onOpenSponsors}
    />
  );
};

export default Outro;
