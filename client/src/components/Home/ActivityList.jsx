import React from 'react';
import PropTypes from 'prop-types';
import { defer } from 'lodash';
import { useSafeState, useEventListener } from '@react-hookz/web/esnext';

import ChatInput from '@/components/Chat';

import Activity from './Activity';

const ActivityList = ({ activities }) => {
  const [focusChat, setFocusChat] = React.useState(false);
  const [scrolledToBottom, setScrolledToBottom] = useSafeState(true);
  const messageStream = React.useRef(null);
  const activitiesList = React.useRef(null);

  useEventListener(messageStream, 'scroll', () => {
    const messageStreamHeight = messageStream.current.clientHeight;
    const activitiesListHeight = activitiesList.current.clientHeight;

    const bodyRect = document.body.getBoundingClientRect();
    const elemRect = activitiesList.current.getBoundingClientRect();
    const offset = elemRect.top - bodyRect.top;
    const activitiesListYPos = offset;

    const newScrolledToBottom = activitiesListHeight + (activitiesListYPos - 60) <= messageStreamHeight;
    if (newScrolledToBottom) {
      if (!scrolledToBottom) {
        setScrolledToBottom(true);
      }
    } else if (scrolledToBottom) {
      setScrolledToBottom(false);
    }
  });

  const scrollToBottomIfShould = React.useCallback(() => {
    if (scrolledToBottom) {
      messageStream.current.scrollTop = messageStream.current.scrollHeight;
    }
  }, [scrolledToBottom]);

  React.useEffect(() => {
    scrollToBottomIfShould(); // Only if activities.length bigger
  }, [scrollToBottomIfShould, activities]);

  const scrollToBottom = React.useCallback(() => {
    messageStream.current.scrollTop = messageStream.current.scrollHeight;
    setScrolledToBottom(true);
  }, [setScrolledToBottom]);

  const handleChatClick = () => {
    setFocusChat(true);
    defer(() => setFocusChat(false));
  };

  return (
    <div className="main-chat">
      <div onClick={handleChatClick} className="message-stream h-100" ref={messageStream} data-testid="main-div">
        <ul className="plain" ref={activitiesList}>
          {activities.map((activity, index) => (
            <li key={index} className={`activity-item ${activity.type}`}>
              <Activity activity={activity} scrollToBottom={scrollToBottomIfShould} />
            </li>
          ))}
        </ul>
      </div>
      <div className="chat-container">
        <ChatInput scrollToBottom={scrollToBottom} focusChat={focusChat} />
      </div>
    </div>
  );
};

ActivityList.propTypes = {
  activities: PropTypes.array.isRequired,
};

export default ActivityList;
