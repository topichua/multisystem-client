import styled from "styled-components";

export const Section = styled.section`
  min-width: 0;

  & + & {
    margin-top: 12px;
  }
`;

export const SectionTitle = styled.div`
  padding: 6px 12px;
  color: ${({ theme }) => theme.colors.functional.text.subdued};
  font-size: ${({ theme }) => theme.fontSize.small};
  font-weight: 600;
`;

export const GroupHead = styled.div<{ $touch: boolean }>`
  display: flex;
  align-items: center;
  gap: 2px;
  min-width: 0;
  min-height: ${({ $touch }) => ($touch ? 44 : 36)}px;

  .ant-btn-icon-only {
    flex: 0 0 auto;
    ${({ $touch }) => $touch && "width: 40px; height: 44px;"}
  }
`;

export const GroupToggle = styled.button`
  display: flex;
  align-items: center;
  align-self: stretch;
  flex: 1 1 auto;
  gap: 8px;
  min-width: 0;
  padding: 6px 8px 6px 12px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: ${({ theme }) => theme.colors.functional.text.primary};
  cursor: pointer;
  font-weight: 600;
  text-align: left;

  &:hover {
    background: ${({ theme }) => theme.colors.functional.background.hover};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.functional.border.selected};
    outline-offset: -2px;
  }
`;

export const GroupChevron = styled.span<{ $open: boolean }>`
  display: inline-flex;
  flex: 0 0 auto;
  transform: rotate(${({ $open }) => ($open ? 90 : 0)}deg);
  transition: transform 0.15s ease;
`;

export const GroupName = styled.span`
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const GroupCount = styled.span`
  flex: 0 0 auto;
  color: ${({ theme }) => theme.colors.functional.text.subdued};
  font-weight: 400;
`;

export const GroupEmpty = styled.div`
  padding: 8px 12px;
  color: ${({ theme }) => theme.colors.functional.text.subdued};
`;
